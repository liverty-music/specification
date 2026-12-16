# Spec Delta

## Purpose

Sends the email of a delivery key once, as steps of the process that asks for it.

```mermaid
sequenceDiagram
    participant W as process
    participant M as mail service
    loop until accepted
        W->>M: step send: Find(key)
        alt the mail service has it
            M-->>W: message id
        else it has none
            W->>M: step send: the send behavior, carrying the key
            M-->>W: message id, or unknown
        end
        Note over W: unknown: durable sleep, at least 5 minutes
    end
```

What the process keeps after each step:

| step | kept | never kept |
|------|------|------------|
| send, accepted or already there | the message id | the recipient's address, the subject and body, a verification code, a link |
| send, unconfirmed | that it is unconfirmed | the same |
| send, refused | the failure's code | the same |
| durable sleep | when to wake | |

## ADDED Requirements

### Requirement: Every email is sent through Send
Every usecase that sends an email SHALL send it through Send, with a delivery key and the send behavior to call. In one step, Send SHALL ask EmailDelivery.Find for the key and, only when there is no such email, call the send behavior with the key. A step that runs again SHALL ask again before it sends. A step of a run that is taken up again after its process stopped SHALL wait 1 minute before it asks; a run an admin resumes or runs again waits nothing. Send SHALL write nothing to the database of the product.

#### Scenario: First send
- **WHEN** Send runs for a key the mail service has no email for
- **THEN** one email is sent and the step keeps its message id

#### Scenario: Already there
- **WHEN** Send runs for a key the mail service has an email for
- **THEN** nothing is sent and it succeeds

#### Scenario: Stopped after the email was accepted
- **WHEN** the process stops after the mail service accepted the email and before the step ended, and runs again
- **THEN** the email is found after the wait and one email exists

#### Scenario: Stopped before the email was handed over
- **WHEN** the process stops before the mail service got the email, and runs again
- **THEN** the email is sent once

#### Scenario: Taken up again after a stop
- **WHEN** the process stops during a run and the run is taken up again
- **THEN** the step waits 1 minute before it asks EmailDelivery.Find

#### Scenario: Resumed by an admin
- **WHEN** an admin resumes a run or runs it again
- **THEN** the step asks EmailDelivery.Find without waiting

### Requirement: An unconfirmed send is looked up before it is repeated
Send alone SHALL repeat a send; a caller SHALL NOT retry around it. When EmailDelivery.Find or the send behavior fails with Unavailable, the send is unconfirmed: Send SHALL keep that, wait at least 5 minutes and run the step again. Waits SHALL double from 5 minutes to at most 1 hour. A caller MAY limit how often the send behavior is called; when the limit is reached and the mail service still has no email with the key, Send SHALL fail with Unavailable. An email MAY be sent a second time when the mail service reports it only after the next step asked, when two runs of one process execute at the same time, when an admin resumes or runs again a run before the mail service reports its unrecorded email, or after 45 days.

#### Scenario: Timeout after the mail service accepted
- **WHEN** the send behavior fails with Unavailable although the mail service accepted the email
- **THEN** after the wait the email is found and nothing is sent again

#### Scenario: Never arrived
- **WHEN** the send behavior fails with Unavailable and the mail service has no email with the key
- **THEN** after the wait the email is sent

#### Scenario: Limit reached
- **WHEN** a caller allows 4 sends and the mail service has no email with the key after the fourth and its wait
- **THEN** Send fails with Unavailable

#### Scenario: Mail service cannot be asked
- **WHEN** EmailDelivery.Find fails with Unavailable
- **THEN** nothing is sent and the step runs again after the wait

### Requirement: Another failure ends the send
When the send behavior or EmailDelivery.Find fails with any code other than Unavailable, Send SHALL fail with that failure.

#### Scenario: Nothing to send
- **WHEN** the send behavior fails with FailedPrecondition
- **THEN** Send fails with FailedPrecondition and nothing is sent
