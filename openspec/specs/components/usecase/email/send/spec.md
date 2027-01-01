# components/usecase/email/send Specification

## Purpose
EmailUseCase.Send sends one email as two steps of the process that asks for it.

```mermaid
sequenceDiagram
    participant W as process
    participant Email
    participant M as mail service
    W->>Email: Create "step create, then read what the email is about"
    W->>Email: Find "step send, asks the mail service by the Email id"
    alt the mail service has it
        M-->>W: message id
    else it has none
        W->>M: step send: the send behavior, carrying the id
        M-->>W: message id
    end
```

What the process keeps after each step:

| step | kept | never kept |
|------|------|------------|
| create | the Email id, the recipient's address and language, the fields of the body | a verification code, a link |
| send | the message id | the subject and body, a verification code, a link |

A step that fails keeps no result; it is tried again, and only the last failure is kept when the process ends with it.

## Requirements

### Requirement: Every email is sent through Send
Every usecase that sends an email SHALL send it through Send, with its kind and the send behavior to call. Send SHALL first create the Email (Email.Create) and read what the email is about, as one indivisible step. In a second step it SHALL ask Email.Find for that Email and, only when there is no message, call the send behavior with the Email id.

#### Scenario: First send
- **WHEN** Send runs and the mail service has no message for the Email
- **THEN** one email is sent and the step keeps its message id

#### Scenario: Already there
- **WHEN** the send step runs for an Email the mail service has a message for
- **THEN** nothing is sent and it succeeds

#### Scenario: Stopped before the email was handed over
- **WHEN** the process stops before the mail service got the email, and runs again
- **THEN** the email is sent once

### Requirement: A send step that runs again asks before it sends
A step of Send that runs again SHALL ask Email.Find again before it sends. A send step of a run that is taken up again after its process stopped SHALL wait 1 minute before it asks. A run an admin resumes may wait too, because the runtime counts a resume like a recovery after a stop.

#### Scenario: Stopped after the email was accepted
- **WHEN** the process stops after the mail service accepted the email and before the step ended, and runs again
- **THEN** the message is found after the wait and one email exists

#### Scenario: Taken up again after a stop
- **WHEN** the process stops during a send step and the run is taken up again
- **THEN** the step waits 1 minute before it asks Email.Find

### Requirement: A send that fails for the moment is tried again
When Email.Find or the send behavior fails with Unavailable or DeadlineExceeded, the send step SHALL fail with it and be tried again: first after 1 minute, then at doubling intervals of at most 1 hour, until the process's deadline. That is 24 hours for an email, and for the email of an EmailVerification the moment the EmailVerification is 1 hour old.

#### Scenario: Timeout after the mail service accepted
- **WHEN** the send behavior fails with DeadlineExceeded although the mail service accepted the email
- **THEN** the next try finds the message and nothing is sent again

#### Scenario: Never arrived
- **WHEN** the send behavior fails with Unavailable and the mail service has no message for the Email
- **THEN** the next try sends it

#### Scenario: Mail service cannot be asked
- **WHEN** Email.Find fails with Unavailable
- **THEN** nothing is sent and the step is tried again

#### Scenario: Email of an EmailVerification
- **WHEN** the send behavior for the email of an EmailVerification still fails with Unavailable when the EmailVerification is 1 hour old
- **THEN** it is not tried again

### Requirement: Callers do not retry around Send
A caller SHALL NOT retry around Send. A caller MAY limit how often the send step is tried. An email MAY be sent a second time when the mail service reports it only after the next try asked, when two runs of one process execute at the same time, when an admin runs the process again from its start, or when a send step runs again after the mail service's retention period has passed since an unrecorded send.

#### Scenario: Limit reached
- **WHEN** a caller allows 4 tries and every one fails with Unavailable
- **THEN** Send fails with Unavailable

### Requirement: Another failure ends the send
When the send behavior or Email.Find fails with any other code, Send SHALL fail with that failure.

#### Scenario: Nothing to send
- **WHEN** the send behavior fails with FailedPrecondition
- **THEN** Send fails with FailedPrecondition and nothing is sent
