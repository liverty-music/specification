## Why

A backend workflow records each step's output so that a stopped run goes on from the next step. That only works when a failed step fails, a temporary failure says it is temporary, and a step can safely run again. An audit of every registered workflow found many that break these rules:

- A rate limit or outage of Stripe, Postmark, Zitadel, a push service or Google Places is reported under a code that is never retried. A fan can be charged and get no tickets, and a verification email is never retried.
- Failures are recorded as successes: push sends, reminder sends, account checks before a payout, the Organizer check before a concert search.
- A step that runs again repeats an effect: a second Notification, a second email, a second lottery of resale tickets, orphaned Series.
- The runtime itself breaks replay after a deadline and reads an outdated attempt count, and may keep a payment client secret in a stored error.

## What Changes

- Every external failure that is temporary reaches the step as `Unavailable` or `DeadlineExceeded`; money writes with an unknown outcome stay `Internal`.
- No step ends as successful when its action failed. Failures that never pass are reported to an admin.
- Every step that only writes the database is a DBOS transaction step (DBOS v1.11.0). Steps with several effects are split.
- Every email is an `Email` entity: one step creates it, one step asks Postmark for its id and sends only when there is none, retried by the step's retry policy. Emails sent by event consumers and by a goroutine move into workflows.
- A push is sent by its own workflow for each `PushSubscription`, with the Web Push `Topic` header.
- Every workflow has a deadline; the runtime no longer branches on the clock or records a secret.
- **Behaviour changes to note:** concert searches are limited to 8 starts a minute instead of 8 at once; a failed Organizer check no longer lets the search go on; a failed payout account refresh no longer uses the stored status; a reminder is delivered once per fan, sale and stage.
- The four email send time attributes are removed. **BREAKING** for the wire: `entity.v1.Order.confirmation_send_time` is removed (no client reads it).
- Out of scope: confirming that an accepted email reached the recipient (specification#1628).

No screen or fan action changes, so no analytics event is added.

## Capabilities

### New Capabilities

- `components/entity/email`
- `components/entity/email/create`
- `components/entity/email/find`
- `components/usecase/email/send`

### Modified Capabilities

- `components/infrastructure/backend/process/durable-workflows`: temporary failures, failures and successes, deadlines, secrets, start-up, repeated steps.
- `components/infrastructure/backend/process/event-delivery`: a delivery that fails for the moment is delivered again.
- The eleven send behaviors of `order`, `lottery-entry`, `resale-entry`, `resale-listing`, `user` and `organizer`: they carry the `Email` id.
- `components/entity/push-subscription/send`: only the latest undelivered message of one tag is kept.
- `components/usecase/notification/*` (six send behaviors and `deliver`), `components/usecase/user/create`, `notify-passkey-change`, `reissue-email-verification`, `send-passkey-recovery-link`, `components/usecase/organizer/send-sign-in-links`: send through `EmailUseCase.Send`, retried until the deadline.
- `components/usecase/ticket-sale-reminder/deliver-reminder`, `ticket-sale/scan-due-reminders`, `settlement/release-due-settlements`, `series/remove-empty-discovered-series`, `concert/search-new-concerts`: failures are retried and reported instead of skipped.
- Purposes of `order`, `lottery-entry`, `resale-entry`, `resale-listing`: the email send time attribute is removed.

## Impact

- **specification**: `order.proto` field 13 reserved, released before backend drops the column.
- **backend**: usecases, workflow runtime, `rdb`, `mail`, Stripe, Zitadel, Web Push and Google adapters, event consumers, DBOS v1.11.0, migrations for `emails` and the dropped columns.
- **cloud-provisioning**, **frontend**: none.
