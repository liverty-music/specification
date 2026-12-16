# Spec Delta

## Purpose

Sends the email of a delivery key once, as the steps of the process that asks for it.

```mermaid
sequenceDiagram
    participant W as process
    participant D as EmailDelivery
    participant M as mail service
    W->>D: step send: Claim(key)
    D-->>W: new
    W->>M: step send: the send behavior, carrying the key
    M-->>W: accepted
    W->>D: transaction: MarkSent(key)
    Note over W,M: outcome unknown, or the process stopped inside step send
    W->>W: durable sleep, at least 5 minutes
    W->>M: step find: Find(key)
    alt reported
        W->>D: transaction: MarkSent(key)
    else not reported
        W->>D: transaction: Release(key)
        Note over W: back to step send
    end
```

## ADDED Requirements

### Requirement: Every email is sent through Send
Every usecase that sends an email SHALL send it through Send, with a delivery key and the send behavior to call. Send SHALL claim the key with EmailDelivery.Claim and, when the delivery is new, call the send behavior with the key in the same step; when that succeeds it SHALL record it with EmailDelivery.MarkSent. When the delivery is not new and is Sent, Send SHALL succeed without sending.

#### Scenario: First send
- **WHEN** Send runs for a new key
- **THEN** one email is sent and the delivery is Sent

#### Scenario: Sent before
- **WHEN** Send runs for the key of a Sent delivery
- **THEN** nothing is sent and it succeeds

#### Scenario: Stopped after the email was accepted
- **WHEN** the process stops after the mail service accepted the email and before the step ended, and runs again
- **THEN** one email exists and the delivery is Sent

### Requirement: An unconfirmed send is looked up before it is repeated
Send alone SHALL repeat a send; a caller SHALL NOT retry around it. When the send behavior fails with Unavailable, or Send finds a delivery that is neither new nor Sent, the send is unconfirmed. Send SHALL then wait at least 5 minutes, ask EmailDelivery.Find, and record a reported email with MarkSent; an email the mail service does not report SHALL be released with EmailDelivery.Release and sent again. Waits SHALL double from 5 minutes to at most 1 hour. A caller MAY limit how often the send behavior is called; when the limit is reached and the email is still not reported, Send SHALL release the delivery and fail with Unavailable. An email MAY be sent again when the mail service first reports it more than 5 minutes after accepting it, or when its send was not recorded for 45 days.

#### Scenario: Timeout after the mail service accepted
- **WHEN** the send behavior fails with Unavailable although the mail service accepted the email
- **THEN** after the wait the email is found, nothing is sent again and the delivery is Sent

#### Scenario: Never arrived
- **WHEN** the send behavior fails with Unavailable and the mail service has no email with the key
- **THEN** after the wait the email is sent

#### Scenario: Stopped before the email was handed over
- **WHEN** the process stops after Claim and before the mail service got the email, and runs again
- **THEN** after the wait the email is sent once

#### Scenario: Limit reached
- **WHEN** a caller allows 4 sends and the fourth is not reported after its wait
- **THEN** no delivery has the key and Send fails with Unavailable

#### Scenario: Mail service cannot be asked
- **WHEN** EmailDelivery.Find fails with Unavailable
- **THEN** it is asked again and nothing is sent meanwhile

### Requirement: Another failure sends nothing
When the send behavior fails with any code other than Unavailable, Send SHALL release the delivery with EmailDelivery.Release and fail with that failure.

#### Scenario: Nothing to send
- **WHEN** the send behavior fails with FailedPrecondition
- **THEN** no delivery has the key and Send fails with FailedPrecondition
