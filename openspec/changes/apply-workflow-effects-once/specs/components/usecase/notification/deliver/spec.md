# Spec Delta

## MODIFIED Requirements

### Requirement: Push to every browser of the fan

Deliver SHALL send the message (PushSubscription.Send) to every PushSubscription of the fan (PushSubscription.ListByUserIDs). The outcome SHALL be Delivered when at least one send is accepted, and Failed otherwise: with the reason "no active push subscription" when the fan has none, with the listing error when the subscriptions cannot be read, and with the reason of the last failed send when every send fails. Each browser's send SHALL run on its own, so one browser's failure or wait never delays another's. A send that fails with Unavailable or DeadlineExceeded SHALL be tried again for up to 24 hours. A send that fails for good with anything other than NotFound SHALL be reported for an admin, and Deliver SHALL still succeed with the outcome of all the sends. Each send SHALL be given the Notification's grouping tag. A PushSubscription whose send fails with NotFound SHALL be removed through PushSubscription.DeleteGone, only that fan's browser, so the removal is not counted as the fan unsubscribing. When Deliver is cancelled before it starts the sends, none SHALL be made; a send already started SHALL go on to its own end.

#### Scenario: One of two browsers accepts

- **WHEN** the fan has two browsers and one send is accepted while the other fails
- **THEN** the outcome is Delivered

#### Scenario: No browser registered

- **WHEN** the fan has no PushSubscription
- **THEN** the outcome is Failed with the reason "no active push subscription"

#### Scenario: Every send fails

- **WHEN** every send fails
- **THEN** the outcome is Failed with the reason of the last failure

#### Scenario: Browser gone

- **WHEN** a send fails with NotFound
- **THEN** that PushSubscription is removed without an unsubscription being announced, and the fan's other browsers keep theirs

#### Scenario: Cancelled after one accepted send

- **WHEN** Deliver is cancelled after the first of three sends was accepted and while the other two are being tried again
- **THEN** the two go on until they are accepted or 24 hours have passed

#### Scenario: Cancelled before the sends start
- **WHEN** Deliver is cancelled before it starts any send
- **THEN** no send is made

#### Scenario: Push service down for a minute
- **WHEN** a browser's push service answers 503 and accepts the send a minute later
- **THEN** that browser gets the message once

#### Scenario: One send refused
- **WHEN** one browser's send fails with Internal and the other's is accepted
- **THEN** the outcome is Delivered and the failed send is reported for an admin

#### Scenario: The tag is passed on
- **WHEN** Deliver sends a Notification
- **THEN** every send is given that Notification's grouping tag
