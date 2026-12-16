# Spec Delta

## Purpose

Sends the email of a delivery key once, however often it is called.

```mermaid
flowchart TD
    A([SendOnce with a key]) --> B{Claim: new?}
    B -- yes --> S[compose and hand to the mail service]
    B -- no --> C{Sent?}
    C -- yes --> OK([succeed])
    C -- no --> D{mail service reports the key?}
    D -- yes --> M[MarkSent] --> OK
    D -- cannot ask --> U([Unavailable])
    D -- no --> E{recent?}
    E -- yes --> U
    E -- no --> R[Release] --> B
    S -- accepted --> M
    S -- refused or not composed --> X[Release] --> F([that failure])
    S -- unknown --> F
```

## ADDED Requirements

### Requirement: One key sends one email
SendOnce SHALL take a delivery key and the email to compose and send. It SHALL claim the key with EmailDelivery.Claim and, when the delivery is new, compose the email and hand it to the mail service carrying the key; when the service accepts it, it SHALL record that with EmailDelivery.MarkSent. For a delivery that is not new it SHALL compose and send nothing and succeed when the delivery is Sent, or when the mail service reports an email carrying the key, which it SHALL then record. It SHALL fail with Unavailable when the mail service does not report the email and the attempt is recent, or when the service cannot be asked.

#### Scenario: First send
- **WHEN** SendOnce runs for a new key
- **THEN** one email is sent and the delivery is Sent

#### Scenario: Called again after the email was sent
- **WHEN** SendOnce runs again for the key of a Sent delivery
- **THEN** nothing is composed or sent and it succeeds

#### Scenario: Stopped before the send was recorded
- **WHEN** the process stops after the email was accepted and before that is recorded, and SendOnce runs again with the key
- **THEN** it finds the email, sends nothing, records the send and succeeds

#### Scenario: Outcome not yet known
- **WHEN** SendOnce runs again within 5 minutes of an attempt whose email the mail service does not report
- **THEN** it fails with Unavailable and sends nothing

#### Scenario: The mail service cannot be asked
- **WHEN** SendOnce runs for an unsent delivery and the mail service cannot be asked
- **THEN** it fails with Unavailable and sends nothing

#### Scenario: Two calls at once
- **WHEN** two calls of SendOnce with one new key run at the same time
- **THEN** one email is sent

### Requirement: An attempt that sent nothing is released
When the email cannot be composed, or the mail service refuses it, SendOnce SHALL remove the delivery with EmailDelivery.Release and fail with that failure, so the next call sends at once. When the outcome of handing over the email is unknown, it SHALL keep the delivery and fail. When EmailDelivery.Release fails with FailedPrecondition, because another call changed the delivery, SendOnce SHALL fail with Unavailable. An unsent attempt that is no longer recent and whose email the mail service does not report SHALL be released and sent again. The mail service reports an email for 45 days; an email whose send was not recorded MAY be sent again after that, or when the service takes more than 5 minutes to report it.

#### Scenario: Refused by the mail service
- **WHEN** the mail service refuses the email and SendOnce runs again with the key
- **THEN** it sends the email without waiting

#### Scenario: Outcome of the send unknown
- **WHEN** handing over the email times out or the mail service answers with a server error
- **THEN** SendOnce fails and the delivery is kept, so a call within 5 minutes sends nothing

#### Scenario: Email cannot be composed
- **WHEN** composing the email fails
- **THEN** no delivery has the key and SendOnce fails with that failure

#### Scenario: Release lost to another call
- **WHEN** EmailDelivery.Release fails with FailedPrecondition
- **THEN** SendOnce fails with Unavailable

#### Scenario: Never arrived
- **WHEN** SendOnce runs again more than 5 minutes after an attempt whose email the mail service does not report
- **THEN** the email is sent
