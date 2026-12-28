A backend or frontend task that fixes a defect ships a test that fails before the fix and passes after it; quote both results in the pull request. Every changed scenario gets a test with its `@spec` reference.

## 1. specification: rejection reason and API comments (components/entity/rejected-scan)

- [x] 1.1 Add `REJECTED_SCAN_REASON_BEING_SOLD = 7` to `rejected_scan.proto` and accept it as the reason of a `RejectedTicket` in `scanner_service.proto`. Update the comments that state the old times: `ticket_stock.proto`, `resale_listing.proto`, `resale_entry.proto` (entity) and the services for resale listings and resale entries. Verify with the repository's proto checks in CI (lint and breaking).
- [x] 1.2 Merge, release, and confirm that BSR generation finished for the new version. Released as v0.135.0 (BSR commit 9f5c53bf05d2).

## 2. backend: one seat admits one person (components/entity/ticket/admit, components/entity/resale-entry/persist-draw-outcome, components/entity/order/issue)

- [x] 2.1 Entity rules: a Ticket whose listing is being sold is not admissible; AdmitOutcome and RejectedScanReason `BeingSold`; a listing is free for a draw only when its Ticket is Issued and not admitted. Verify one unit test per scenario of `entity/ticket`, `entity/resale-listing` "Being sold" and "Free for a draw", and `entity/rejected-scan`.
- [x] 2.2 Regression test: list a Ticket, draw, admit the listing fan, issue, admit the winning fan, and the same with the listing fan admitted before the draw. Before the fix both count 2 Admissions for the one seat; after it 1.
- [x] 2.3 Ticket.Admit locks the Ticket, then checks and updates in a second statement (design decision 3) and reports BeingSold. The draw locks the Tickets of the free listings and skips an admitted or Voided one. Issue refuses an admitted Ticket. Verify the contract scenarios of the three specs, a concurrency test in which a draw and an admission of the same Ticket run at the same time and exactly one of them wins, a second one for Issue against Admit, and extend `TestTicketAdmissibleParity` and `TestResaleEntryRepository_FreeListingsParity`.
- [x] 2.4 Migration: accept reason 7 in `chk_rejected_scans_reason`, grant `reception-api` the reads of design decision 3, update the comments of `rejected_scans` and `resale_listings`. Verify that Admit succeeds with only the rights of `reception-api` and fails without the new grants.
- [x] 2.5 TicketUseCase.Admit and the reception RPC return and record BeingSold (components/usecase/ticket/admit). Verify one unit test per new scenario, including a group of which one Ticket is being sold.

## 3. backend: the deadline and the opening of admission (components/entity/resale-listing, components/usecase/resale-entry/draw, components/usecase/order/issue)

- [x] 3.1 The resale deadline is 4 hours before the start time and the draw times follow it; a listing being sold is not Expired. Verify the scenarios of `entity/resale-listing`, `entity/resale-entry` "Draw times of an event", `usecase/resale-listing/list` and `create`, and a test that the deadline lies before the opening of admission.
- [x] 3.2 The last draw runs late until admission opens and allocates nothing afterwards, by the clock read inside the step (design decision 4). Verify the scenarios "Last draw missed", "Last draw missed until admission opened" and "Last draw started on time but drawn late".
- [x] 3.3 Charging a won ResaleEntry stops when admission opens (design decision 5), keeping the step names. Verify every scenario of "Issue a won resale entry" that names admission, and that a workflow recorded by the previous version replays to its end.
- [x] 3.4 `StepOption` for the maximum wait between tries, 1 minute for every step of the issue of a won ResaleEntry, the steps after the charge included (design decision 5). Verify the scenarios "Provider reachable again before admission opens" and "Provider unreachable right after the charge", and that the issue of a lottery entry and of a checkout keep the present limit.
- [x] 3.5 The ended email says that the payment was not completed before admission opened, in Japanese and English (components/usecase/notification/send-resale-entry-ended).
- [x] 3.6 Merge (the migration reaches production), release, and check in production, read-only: the migration is applied, `reception-api`, `fan-api` and `workflow-worker` run the new image, and their logs show no permission or replay error. Run the Stripe Sandbox E2E (`gh workflow run stripe-sandbox-e2e.yml`) and quote the result.

## 4. frontend: fan app (components/infrastructure/fan/web)

- [x] 4.1 `resaleDeadline` returns 4 hours before the start time. Update the application screen, the final confirmation and the tickets screen in Japanese and English. Verify the scenarios of `route/new-resale-entry` and `route/tickets`, in a browser with Playwright too: a 14:00 event shows the deadline 10:00.
- [x] 4.2 Terms of Service: the official resale article in Japanese and English and its last updated date. Verify the scenarios of `global/legal-document`.

## 5. frontend: reception and organizer console (components/infrastructure/organizer/web)

- [x] 5.1 The reception screen explains BeingSold, and the reception guide gets a card for it. Verify the scenario "Ticket being resold" in a component test and in a browser at phone size.
- [x] 5.2 `admissionWindowOf` uses the start time; correct its test, which asserts the open time, and the two guides. Verify the scenario "Admission window of an event with an open time": failing before, passing after.
- [x] 5.3 Merge, release, and check in production that the Terms of Service, the organizer guide and the reception guide show the new texts.

## 6. cloud-provisioning: runbook (components/usecase/order/issue)

- [x] 6.1 Add to `docs/runbooks/workflow-needs-admin.md` the case of an issue workflow that stopped with its ResaleEntry still Won: the listed Ticket is refused at the venue, so resolve it before admission opens, and how (`resume` or `fork`, or cancel the win once the provider confirms that nothing was charged). Include the case of the scenario "Listed ticket already admitted": the winning fan was charged and has no Ticket, so the charge is refunded. Verify the commands against the subcommands the worker has.

## 7. specification: documents

- [x] 7.1 Correct the times in `docs/topics/ticket-lifecycle.html` (figure, caption and source table), `docs/organizer-console-story-map.md` and `docs/resale-design.md`. Verify that a search of `docs/` finds no other text that states the old resale deadline or an admission window counted from the open time.

## 8. backend: verify findings (components/usecase/order/issue, components/entity/resale-entry/persist-draw-outcome)

- [x] 8.1 Once admission has opened, a release of the card authorization that fails because the payment provider cannot be reached records, on every failed try, an ERROR line of its own with the fixed message `resale win unresolved after admission opened`, which an alert of its own reports (task 10.2), so an admin is told while the release is retried; the failed try stays at WARNING. Verify that the scenarios "Outcome unknown at the show", "Admin needed while a step is tried again" and "Condition lasting over several tries" assert that line: failing before, passing after.
- [x] 8.2 Add the test for the scenario "Resale ticket of an event that requires verification".
- [x] 8.3 Replace the assertion-only test of the 1-minute limit with one that runs a real DBOS step and fails when the limit is ignored (scenarios "Provider reachable again before admission opens" and "Provider unreachable right after the charge").
- [x] 8.4 Add a deterministic test of the Ticket row lock in Admit: a transaction locks the Ticket and allocates its listing to a Won entry, Admit waits, and after the commit reports BeingSold. Verify that it fails without `FOR UPDATE` and with the check folded into one statement.
- [x] 8.5 Merge, release, and check in production, read-only, that `workflow-worker` runs the new image and logs no error.
- [x] 8.6 Give the Stripe client a logger that writes through the application's structured logger at WARNING or below: the SDK's default logger writes `[ERROR]` lines to stderr for every failed call, which are recorded at ERROR, so a failed try of the release is logged at ERROR (`structured-logging`) and uses up the notification of the Workflow Worker error-log alert. Verify that a call against a failing server writes nothing at ERROR, stderr included: failing before, passing after.
- [x] 8.7 Merge, release, and check in production, read-only, that the workloads that call Stripe run the new image and log no error.

## 9. frontend: verify findings (components/infrastructure/fan/web/route/tickets)

- [x] 9.1 Add the tests for the scenarios "Resale closed" and "Sale being completed"; fix the screen if one of them fails.

## 10. cloud-provisioning: verify findings (components/usecase/order/issue)

- [x] 10.1 `docs/runbooks/workflow-needs-admin.md`: say that the alert of task 10.2 now reports a release that cannot reach the payment provider after admission opened, and what to do then.
- [x] 10.2 Give the line `resale win unresolved after admission opened` an alert policy of its own with a `notificationRateLimit` of 300s, and exclude it from the Workflow Worker error-log policy, as "workflow needs an admin" is: that policy notifies at most once per 12 hours for every ERROR of the worker, so another error can hide this one until after the event. Name the new policy in the runbook entry of 10.1. The prod `pulumi up` is the owner's to approve. Verify with `pulumi preview` on prod and, after the apply, that the policy exists.
