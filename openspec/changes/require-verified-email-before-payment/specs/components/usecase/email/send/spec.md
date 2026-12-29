## MODIFIED Requirements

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
