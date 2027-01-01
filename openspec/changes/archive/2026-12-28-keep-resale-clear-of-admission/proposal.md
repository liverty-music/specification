## Why

Today one seat can admit two people. A fan who listed a Ticket for official resale (公式リセール) can be admitted with it before or after a resale draw allocates it, and the winning fan is then charged and admitted for the same seat. A test against the current backend, written for this plan, showed two Admissions for one seat in both orders. Nothing separates resale from admission: resale closes at the same moment admission opens (3 hours before the start time), and a won entry may be charged until the start time, 3 hours into admission.

## What Changes

- **BREAKING** for fans: resale closes **4 hours before the start time**, the only rule. The rule "12:00 on the event's day, if that is earlier" goes away. The last draw runs at that time, and no 12:00 draw runs after it or on the event's day. The draws at 12:00 on the earlier days stay.
- Admission still opens 3 hours before the start time. Winners are charged in the hour between the two. From the opening of admission on, no listing is allocated and no charge is started.
- A win that is not charged when admission opens is cancelled: the winning fan is told and not charged, and the listing fan's Ticket admits them as before.
- A Ticket that a draw gave to another fan admits no one until that fan is charged or the win is cancelled, so the winning fan has priority. Staff see that the ticket is being resold and scan it again after a while.
- A draw no longer allocates a listing whose Ticket was admitted, and an admitted Ticket is never replaced by a new one for another fan.
- A last draw that could not run at the deadline (the worker was stopped) now runs late, as long as admission has not opened. Today it allocates nothing.
- Fix found on the way: the Reception tab of the organizer console and two guides say that admission opens 3 hours before the **open time**. The rule, and what the backend enforces, is 3 hours before the **start time**, so staff who follow the console are told a time at which scans are still refused.

No analytics event is added: the change adds no screen and no fan action. `order paid` and the existing resale events already count sales, and refusals at the venue are stored as RejectedScans.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

Entities:
- `components/entity/resale-listing`: close time 4 hours before the start time; new "Being sold"; what is open, expired and free for a draw.
- `components/entity/resale-entry`: draw times of an event. (Purpose): when a payment counts as not completed.
- `components/entity/resale-entry/persist-draw-outcome`: refuses a listing whose Ticket was admitted.
- `components/entity/ticket`: a Ticket whose listing is being sold is not admissible.
- `components/entity/ticket/admit`: new outcome BeingSold.
- `components/entity/rejected-scan`: new reason BeingSold. (Purpose)
- `components/entity/order/issue`: refuses a won ResaleEntry whose listed Ticket was admitted.

Usecases:
- `components/usecase/resale-entry/draw`: the last draw may run late, until admission opens.
- `components/usecase/order/issue`: charging a won ResaleEntry stops when admission opens. (Purpose)
- `components/usecase/ticket/admit`: rejects with reason BeingSold. (Purpose)
- `components/usecase/resale-listing/list`: a listing being sold is not returned Expired.
- `components/usecase/resale-listing/create`: scenario for the new deadline.
- `components/usecase/notification/send-resale-entry-ended`: wording. (Purpose)

Screens:
- `components/infrastructure/fan/web/route/new-resale-entry`, `components/infrastructure/fan/web/route/tickets`, `components/infrastructure/fan/web/global/legal-document`: the new deadline.
- `components/infrastructure/organizer/web/route/scanner`: the message for a ticket being resold.
- `components/infrastructure/organizer/web/route/event`: the admission window shown to the Organizer.

Stories:
- `stories/resell-a-ticket`: the new deadline and "One seat admits one person". (Purpose)
- `stories/enter-a-venue-with-a-ticket`: a ticket being resold waits for the sale.

Infrastructure:
- `components/infrastructure/backend/process/structured-logging`: a condition that needs an admin while a step is still being tried again is recorded at ERROR in a line of its own.

Unchanged although related: `entity/scanner` (the admission window stays as it is), `entity/ticket-stock` (its resale is open until the resale deadline, whichever time that is), `entity/resale-listing/withdraw` and `entity/resale-entry/revert-win` (their rules already refer to the names above).

## Impact

- **specification**: proto adds `REJECTED_SCAN_REASON_BEING_SOLD = 7` and updates comments; a Release and BSR generation follow. `docs/topics/ticket-lifecycle.html`, `docs/organizer-console-story-map.md` and `docs/resale-design.md` state the old times.
- **backend**: entity rules, resale draw, admission, issue workflow, emails; one migration (a wider check on `rejected_scans.reason`, read access for `reception-api` to the tables that tell whether a listing is being sold, comments). The migration reaches production when the pull request merges.
- **frontend**: fan texts and the resale deadline, Terms of Service, reception screen, Reception tab, two guides.
- **cloud-provisioning**: one runbook entry and one alert policy, applied to prod with `pulumi up`.
- Two other changes are being planned at the same time, least-privilege database roles and one Event row per concert. The first also edits what `reception-api` may read; whichever merges second adapts to the other.
