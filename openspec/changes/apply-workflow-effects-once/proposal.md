## Why

A workflow step interrupted by a deploy or a killed worker runs again. For two kinds of effect a second run repeats it: the Notification record is stored again, and a notification email is sent again, because the email provider has no idempotency key. The specs already promise one email per fact, and the audit of every registered workflow (backend#1077) left these two unfixed.

A second problem has the same cause. Four emails (order confirmation, lottery loss, resale entry ended, resale sold) are sent by event consumers, which give up after 3 retries starting at 500 ms. A short outage of the email provider loses the email, although the specs say the send is run again.

## What Changes

- A Notification is recorded in the same database transaction as the workflow's own checkpoint, so a step that runs again stores no second Notification.
- A new entity, EmailDelivery, records each notification email before it is sent. When a send was not recorded, the sender asks the email provider whether it has the message before sending again.
- The four emails sent by event consumers move into workflows, so they are retried until they are sent.
- EmailDelivery replaces the four "email send time" attributes (Order, LotteryEntry, ResaleEntry, ResaleListing). **BREAKING** for the wire: `entity.v1.Order.confirmation_send_time` is removed (no client reads it).
- DBOS is upgraded from v1.10.0 to v1.11.0, which lets the existing repositories run on a DBOS transaction.
- Emails that carry a one-time link (email verification, passkey registration, organizer sign-in) do not change: sending a newer link again is correct.

No screen or fan action changes, so no analytics event is added.

## Capabilities

### New Capabilities

- `components/entity/email-delivery`
- `components/entity/email-delivery/claim`
- `components/entity/email-delivery/reclaim`
- `components/entity/email-delivery/mark-sent`

### Modified Capabilities

- `components/infrastructure/backend/process/durable-workflows`: a step that runs again stores no second Notification and sends no second email.
- `components/entity/order/send-confirmation-email`, `components/entity/order/send-cancellation-email`, `components/entity/order/send-refund-email`, `components/entity/lottery-entry/send-loss-email`, `components/entity/resale-entry/send-ended-email`, `components/entity/resale-listing/send-sold-email`, `components/entity/user/send-passkey-change-email`: each sends its email once per fact.
- `components/usecase/notification/send-order-confirmation`, `send-lottery-loss`, `send-resale-sold`, `send-resale-entry-ended` (Purpose): retried until sent; the send-once rule moves to the behavior. Their sequence diagrams drop the Due and Mark calls.
- `components/entity/order`, `lottery-entry`, `resale-entry`, `resale-listing` (Purpose): the email send time attribute is removed.
- `components/usecase/notification/deliver` and `components/usecase/ticket-sale-reminder/deliver-reminder` are unchanged: what they promise does not change.

## Impact

- **specification**: `order.proto` loses field 13 (reserved), released before backend drops the column.
- **backend**: `internal/usecase` (Flow gains a transaction, delivery and send workflows), `internal/infrastructure` (workflow runtime, `rdb`, `mail`), `internal/adapter/event` (consumers start workflows), DBOS v1.11.0, migrations (add `email_deliveries`, later drop four columns).
- **cloud-provisioning**, **frontend**: none.
