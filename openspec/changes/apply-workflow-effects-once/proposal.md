## Why

A workflow step interrupted by a deploy or a killed worker runs again. For two kinds of effect a second run repeats it: the Notification record is stored again, and an email is sent again, because the email provider has no idempotency key. The specs already promise one email per fact, and the audit of every registered workflow (backend#1077) left these two unfixed.

A second problem has the same cause. Four emails (order confirmation, lottery loss, resale entry ended, resale sold) are sent by event consumers, which give up after 3 retries starting at 500 ms. A short outage of the email provider loses the email, although the specs say the send is run again.

## What Changes

- A Notification is recorded in the same database transaction as the workflow's own checkpoint, so a step that runs again stores no second Notification.
- A new entity, EmailDelivery, records every email the backend sends, under a delivery key that is the ID of the workflow sending it. The usecase `EmailDelivery.Send` is the one way an email leaves: it runs as separate workflow steps (claim and send, mark sent), and when a send was not confirmed it waits and asks the email provider whether it has the message before sending again.
- The four emails sent by event consumers move into workflows, so they are retried until they are sent. The organizer sign-in links, sent by a background goroutine, move into a workflow too.
- A push sent again replaces the undelivered one at the push service (Web Push `Topic` header), as it already replaces the shown one on the device.
- EmailDelivery replaces the four "email send time" attributes (Order, LotteryEntry, ResaleEntry, ResaleListing). **BREAKING** for the wire: `entity.v1.Order.confirmation_send_time` is removed (no client reads it).
- DBOS is upgraded from v1.10.0 to v1.11.0, which lets the existing repositories run on a DBOS transaction.
- Emails that carry a link (email verification, passkey registration, organizer sign-in) are covered too: a step that runs again no longer mails a second, newer link. A new request from the user still sends a new email.

- A consumer whose handling fails because something is temporarily unavailable is redelivered after 1 minute instead of going to the poison queue, so a database outage no longer drops the email it would have started.
- Out of scope, tracked as its own issue: confirming that an accepted email reached the recipient.

No screen or fan action changes, so no analytics event is added.

## Capabilities

### New Capabilities

- `components/entity/email-delivery`
- `components/entity/email-delivery/find`
- `components/entity/email-delivery/claim`
- `components/entity/email-delivery/release`
- `components/entity/email-delivery/mark-sent`
- `components/usecase/email-delivery/send`

### Modified Capabilities

- `components/infrastructure/backend/process/event-delivery`: a delivery that fails for the moment is delivered again.
- `components/infrastructure/backend/process/durable-workflows`: a step that runs again stores no second Notification and sends no second email.
- The eleven send behaviors carry the delivery key: `components/entity/order/send-confirmation-email`, `send-cancellation-email`, `send-refund-email`, `lottery-entry/send-loss-email`, `resale-entry/send-ended-email`, `resale-listing/send-sold-email`, `user/send-passkey-change-email`, `user/send-verification`, `user/resend-verification`, `user/send-passkey-registration-link`, `organizer/send-sign-in-links`.
- `components/entity/push-subscription/send`: only the latest undelivered message of one tag is kept.
- `components/usecase/notification/send-order-confirmation`, `send-lottery-loss`, `send-resale-sold`, `send-resale-entry-ended`: retried until sent. Their Purposes drop the Due and Mark calls.
- `components/usecase/user/notify-passkey-change`, `components/usecase/notification/send-event-cancelled`, `send-order-refunded`: send through `EmailDelivery.Send`, so an unavailable mail service no longer fails the run.
- `components/usecase/user/create`, `send-passkey-recovery-link`, `reissue-email-verification`, `components/usecase/organizer/send-sign-in-links`: a run again sends no second email.
- `components/entity/order`, `lottery-entry`, `resale-entry`, `resale-listing` (Purpose): the email send time attribute is removed.

## Impact

- **specification**: `order.proto` loses field 13 (reserved), released before backend drops the column.
- **backend**: `internal/usecase` (Flow gains a transaction and its workflow ID, delivery and send workflows), Web Push sender, `internal/infrastructure` (workflow runtime, `rdb`, `mail`), `internal/adapter/event` (consumers start workflows), DBOS v1.11.0, migrations (add `email_deliveries`, later drop four columns).
- **cloud-provisioning**, **frontend**: none.
