## Context

See proposal.md for the problem. The facts below were checked in the code of `backend` main (`ca6db82c`).

| Fact | Where |
|---|---|
| A resale draw never looks at the Ticket's status or admit time and does not lock the Ticket. | `rdb/resale_entry_repo.go` `resaleEntryFreeListingsQuery`, `resaleEntryAllocateQuery` |
| Ticket.Admit accepts every Issued Ticket without an admit time, allocated or not. | `rdb/ticket_repo.go` `ticketAdmitQuery` |
| Order.Issue voids the listed Ticket whether or not it was admitted. | `rdb/issuance_repo.go` `issuanceVoidTicketsQuery` |
| The resale deadline reuses the constant of the admission window. | `entity/resale_listing.go` `ResaleDeadlineLead = admissionWindowLead` |
| A won entry is charged until the start time. | `entity/resale_entry.go` `ResaleChargeGateAt` |
| A failing step waits twice as long after each try, up to 1 hour. | `infrastructure/workflow/workflow.go` `stepMaxInterval` |

Reproduction: a throwaway integration test seeded one listing and one applying fan, then ran the draw, the admission of the listing fan, the issue and the admission of the winning fan. It counted 2 Admissions for the one seat, both when the listing fan was admitted after the draw and when they were admitted before it. Task 2.2 turns it into the regression test.

## Goals / Non-Goals

**Goals:**
- One seat admits one person, also when a process stops, the payment provider is down, or a scan and a draw happen at the same moment.
- One rule for the resale deadline.
- The time rule makes a conflict rare; the lock makes it impossible.

**Non-Goals:**
- Changing the admission window, the 12:00 draws before the event's day, the resale fee or the refund to the listing fan.
- Letting the Organizer choose the deadline.
- Telling the listing fan in the app that their sale is being completed. The ticket stays shown as 出品中.

## Decisions

### 1. Three times, two of them fixed by the start time

| Time | Example: start 19:00 | What ends or begins |
|---|---|---|
| Resale deadline = start time − 4 hours | 15:00 | Listing, applying and withdrawing end; the last draw runs |
| Admission opens = start time − 3 hours (unchanged) | 16:00 | Allocation and charging end; scanning begins |
| Start time | 19:00 | Nothing for resale any more |

`ResaleDeadlineLead` becomes its own 4-hour constant. The time after which nothing is charged is derived from the admission window, so the two can never drift apart. A test asserts that the deadline is before the opening of admission.

*Alternative:* keep 12:00 as an earlier limit. The owner rejected it: one rule only. For an evening show this moves the deadline later (19:00 start: 12:00 to 15:00), for a matinee earlier (14:00 start: 11:00 to 10:00).

*Alternative:* open admission later. It would change what every Organizer and venue is told, to solve a problem of resale.

The hour in between is long enough: a charge normally takes seconds, and with decision 5 a provider outage of up to about 58 minutes after the last draw still ends in a completed sale.

### 2. Being sold is a name for an existing state, not a new status

A listing is being sold when it is Listed and allocated to a Won ResaleEntry. `ResaleListing.IsBeingSold` already computes this for refunds; the spec now defines it, and admission and expiry use it. No column is added and no stored row changes. A Ticket is admissible only when none of its listings is being sold.

*Alternative:* a new listing status. It would repeat what the entry's state already says, and both would have to change together.

### 3. The Ticket row lock is the backstop

Whoever decides about a Ticket locks its row first and reads the state afterwards:

- **Draw:** under the TicketStock lock it takes today, it first locks the Entered entries and their Orders, then the Tickets of the free listings, each in id order, and keeps only the listings whose Ticket is Issued and without an admit time. The Tickets it locks are those of every Listed listing that is allocated to no entry or to a Lost one, those of a disputed Order included, so that a Dispute closed between the lock and the read leaves no listing unlocked. Today it locks an entry and its Order only when it records the outcome; locking the Tickets before them would break the lock order in the backend `AGENTS.md` (TicketStock, entries, Orders, Tickets) and could deadlock with a refund.
- **Admit:** one transaction with two statements. The first locks the Ticket row. The second checks the Scanner, the Ticket and "being sold", and updates. Two statements are needed: under READ COMMITTED an `UPDATE` that waited for the lock re-checks only its own row, and a `NOT EXISTS` over `resale_listings` would still answer from the older snapshot.
- **Issue:** already locks the Tickets. Voiding now also requires that the Ticket has no admit time. With the two rules above this cannot happen; if it does, Issue fails with FailedPrecondition, the workflow ends without a retry, the entry stays Won and an admin is told, who refunds the charge, instead of a second person being admitted. The refund is not automated: the case shows a broken rule, which a person has to look at.

Admit reports, in this order, AlreadyAdmitted, Voided, BeingSold. `reception-api` needs `SELECT` on `resale_entries (id, state)` and `resale_listings (ticket_id, status, resale_entry_id)`, granted by migration with the role pattern the existing grants use. It already has `UPDATE (admit_time)` on `tickets`, which is what `FOR UPDATE` requires.

*Alternative:* only the time rule, without a lock. A stopped worker or a slow draw would open the gap again.

*Alternative:* the draw writes a mark on the Ticket. Every path that ends a sale would have to clear it, and a missed one would lock a fan out.

### 4. A late last draw runs until admission opens

The schedule does not catch up on minutes that passed while the worker was stopped. Until now a stock that missed its last draw ended every entry as Lost. Now there is an hour before admission, so the first run after the deadline is the last draw and allocates as usual. Whether it may allocate is decided by the clock inside the step, not by the scheduled time, because a draw started for 15:00 can be executed after 16:00. The clock is read inside the recorded step, so a replay does not read it again.

### 5. Charging stops when admission opens, and every step is retried within a minute

`ResaleChargeGateAt` compares with the opening of admission, computed from the start time the plan already records, so workflows that are running during the release need no change of their recorded data. The step names stay as they are, although "release at the start time" no longer describes the moment: the engine finds recorded steps by name and order. A comment says so.

Every step of the issue of a won ResaleEntry gets a maximum wait of 1 minute through a new `StepOption`: not only "capture" and "release at the start time", but also the reads before the charge and, after it, "read captured payment", "issue", the refund and the reversal of the win. The listed Ticket is refused until the last of them is done. The steps after the charge are shared with the lottery and the checkout (`issueCaptured`), so the option is passed in by the resale issue. With the present doubling up to 1 hour, a failure from 15:00 is tried at about 15:34 and then only at 16:08, so the listing fan could be refused at the door long after the provider recovered. The issues of a lottery entry and of a checkout keep the present limit, since no other Ticket waits for them. DBOS supports the setting per step (`WithStepMaxInterval`, v1.11.0, the version in `go.mod`).

### 6. When the outcome of a charge is unknown at the opening, nobody is admitted for that seat yet

The payment provider may have charged the card and failed to answer. Admitting the listing fan would then admit two people or leave a charged fan without a ticket. The entry therefore stays Won and the listed Ticket is refused as BeingSold until the provider answers, which is at most 1 minute after it recovers. This is the only case in which a fan who did nothing wrong waits at the door. It needs an outage of the provider that lasts from the draw until after admission opened.

### 7. Texts

- The reception screen shows for BeingSold: 公式リセールの決済処理中です. The staff guide gets a card for it: 通さない, ask the guest to wait, and scan again after a few minutes; call the Organizer when it stays.
- Fan screens and the Terms of Service say 開演の4時間前.
- The lost reason keeps its name `PAYMENT_NOT_COMPLETED_BEFORE_SHOW`. The email says 入場開始までに instead of 開演までに.

### 8. The admission window shown in the organizer console

`admissionWindowOf` in `organizer/event/reception-tab/admission-window.ts` subtracts 3 hours from the open time, and its test asserts that. The entity spec says "the open time does not affect it". The function, its test, the organizer guide and the reception guide are corrected, and the page's spec now states the time with an example. It ships here because the opening of admission is now also what ends resale, so all screens must agree on it.

### Preview

**No.** The changes to `fan-web` are sentences and one time calculation, both covered by tests. What is risky is the payment and the lock, and the preview receives no payment webhook. The organizer console and the reception screen have no preview.

### Approval before archive

**Yes.** The change touches payments and texts that fans, Organizers and staff read. The `specification` session shows the screens and the production checks before it archives.

### Backend implementation notes

- `grant-each-process-only-what-it-uses` merged first and gave each process a role of its own. A role holds `SELECT` by table, so the migration grants `reception_api` `SELECT` on `resale_entries` and `resale_listings`, and keeps the column grants of decision 3 for the database user that is not yet a member of the role.
- The backend is built against specification v0.135.0, which BSR serves only as `v1.36.12-00000000000000-9f5c53bf05d2.2`. v0.136.0 holds the contract of `keep-one-event-per-concert`, which adds RPCs that change implements.

- The verify findings of the backend are liverty-music/backend#1150, released as v1.198.1. The retry limit of a step is tested on the real engine with a limit of 100 ms (`TestRuntime_StepRetryLimit`); that every step of the issue asks for 1 minute is a separate usecase test.
- Checked in production after the release, read-only: `workflow-worker` runs v1.198.1 and logged no ERROR.

- The Stripe SDK logger finding is liverty-music/backend#1158, released as v1.199.1. The same class was fixed for the OpenTelemetry error handler (its `failed to upload metrics` lines were recorded at ERROR in production) and the PostHog SDK, and the delta of `structured-logging` gains a requirement for what a library logs.
- Checked in production after the release, read-only: `fan-api`, `fan-api-candidate`, `organizer-console-api`, `admin-console-api`, `reception-api` and `workflow-worker` run v1.199.1; no entry at ERROR or above in the `backend` namespace from the release to 2026-12-28 00:05 UTC, and no unstructured line.
- Seen there: `workflow-worker` records a WARNING `OpenTelemetry error` (`failed to upload metrics ... EOF` from the collector) about every half hour. It is not part of this change.

### Frontend implementation notes

- liverty-music/frontend#1390, released as v1.211.0. The frontend is built against specification v0.135.0.
- Checked in production after the release: the Terms of Service in Japanese and English (dated 2026-12-26) state the 4-hour deadline, and both staff guides state that admission opens 3 hours before the start time; the reception guide has the card for a ticket being resold.
- The verdict for a ticket being resold was checked in a browser against the built venue scanner with a mocked API, not at a venue.
- The verify findings of the frontend are liverty-music/frontend#1394, tests only, so no release: the tickets screen already behaved as specified.

### Runbook notes

- liverty-music/cloud-provisioning#962 adds the section "The issue of a won ResaleEntry" to `docs/runbooks/workflow-needs-admin.md`.
- Found by `/opsx:verify`: no alert fired while the release of a card authorization was retried, because the failures were logged at WARNING and Workflow Needs Admin fires only after 24 hours. Task 8.1 records that condition at ERROR in a line of its own, which an alert of its own reports (task 10.2: the Workflow Worker error-log alert notifies at most once per 12 hours for all errors, so it could hide this one), while the failed try stays at WARNING (`structured-logging` gains a requirement for it).
- liverty-music/cloud-provisioning#965 adds the alert policy Resale Win Unresolved. Checked through the Monitoring API after the prod update of 2026-12-27: the policy is enabled with a `notificationRateLimit` of 300s, and the Workflow Worker error-log policy excludes the line. The alert has not been seen to fire.

## Risks / Trade-offs

- [Issue stops 24 hours after it started and leaves the entry Won, for example when the user's IdentityVerification was deleted or an unexpected error occurred. The listed Ticket then stays refused at the door.] → An admin is already told when the workflow stops. A draw is at least 1 hour before admission, and for all but the last draw a day or more. The runbook gets an entry that says this case is urgent before the event and how to resolve it.
- [Fans of evening shows learn the result at 15:00 instead of 12:00 on the day, which is short for those who travel.] → Accepted by the owner with the single rule. The deadline is shown on the application and at the final confirmation.
- [The last draw runs late, seconds before admission opens, because the worker was stopped for almost an hour. A winner's charge may not finish in time: nothing is charged, but the email names a problem at the payment provider.] → Accepted: it takes an outage of the worker that ends in the last seconds before the opening, and nobody is charged or admitted wrongly.
- [A reception screen opened before the release does not know the new reason.] → It shows its general refusal, 入場できません, and asks staff to call the Organizer; nobody is let in by mistake. Reloading the page brings the new text.
- [Between the backend release and the frontend release the fan app shows the old deadline.] → The frontend release follows directly. The product has no users yet.
- [The least-privilege change may remove the read access that decision 3 adds.] → A test runs Admit with the rights of `reception-api`; the other change's session is told about it.

## Migration Plan

1. The proto Release comes first; backend and frontend use the new enum value.
2. The migration widens a check, adds grants and changes comments. It works with the running version, so it can be applied when the pull request merges, before the release.
3. Listings and entries that exist at the release follow the new deadline at once. Rollback is the previous image. RejectedScans already stored with the new reason stay valid, because the check is not narrowed again.
