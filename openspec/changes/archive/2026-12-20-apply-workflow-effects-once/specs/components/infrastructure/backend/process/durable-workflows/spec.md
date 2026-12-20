# Spec Delta

## MODIFIED Requirements

### Requirement: Transient failures are retried; a workflow that cannot finish is reported

A step that fails with Unavailable or DeadlineExceeded SHALL be tried again, first after 1 second and then at doubling intervals of at most 1 hour, until it succeeds or the workflow's deadline passes; a send of an email SHALL first wait 1 minute. A business outcome, such as a card that can no longer be charged, SHALL be a result of the workflow, not a failure. A workflow SHALL be reported for an admin within 5 minutes, and SHALL stay reported until an admin resumes or deletes it, when it ends with any other error, when its process stopped during it more than 100 times, or when it passes its deadline.

#### Scenario: Payment provider unavailable for 10 minutes
- **WHEN** a step fails with Unavailable for 10 minutes and then succeeds
- **THEN** the workflow continues after it and nothing is reported

#### Scenario: Unexpected error
- **WHEN** a step fails with Internal
- **THEN** the workflow ends with that error and is reported for an admin within 5 minutes, with its id and name

#### Scenario: Deadline passed
- **WHEN** a workflow with a 24-hour deadline still retries a step after 24 hours
- **THEN** it stops and is reported for an admin

#### Scenario: Email provider unavailable
- **WHEN** a send of an email fails with Unavailable
- **THEN** the next try starts at least 1 minute later

## ADDED Requirements

### Requirement: A temporary failure of any service reaches the step as temporary
When the database or an external service a step uses is overloaded, limits the rate, cannot be reached or does not answer in time, the step SHALL fail with Unavailable or DeadlineExceeded, whatever status that service answers with. One exception: a write to the payment provider that moves money and whose outcome is unknown SHALL fail with Internal, so an admin checks it before it is made again.

#### Scenario: Payment provider limits the rate
- **WHEN** reading a captured payment answers with a rate limit once and then succeeds
- **THEN** the step is tried again, the workflow continues and nothing is reported

#### Scenario: Place search limit spent
- **WHEN** a step that stores discovered concerts searches for a place and the place catalog answers that the request limit is spent
- **THEN** the step fails with Unavailable and is tried again

#### Scenario: Push service answers with a server error
- **WHEN** a push service answers 503 to a send
- **THEN** the send is tried again

#### Scenario: Money write with an unknown outcome
- **WHEN** the payment provider answers 500 to a request that creates a transfer
- **THEN** the step fails with Internal and the workflow is reported for an admin

### Requirement: A failure is never recorded as a success
A step whose action failed SHALL fail; it SHALL NOT end as successful with the failure only logged or returned as a value. A step SHALL have at most one effect outside the product database, apart from reads, and a step that writes the product database SHALL make no such effect. Issuing a verification code or a link that the email of the same step carries, and that is not recorded, is part of that send. A step that writes the product database SHALL be applied exactly once, also when it is run again.

#### Scenario: A send fails for good
- **WHEN** the email provider refuses a send
- **THEN** the workflow ends with that failure and is reported for an admin

#### Scenario: Code carried by the step's email
- **WHEN** a step issues a verification code and sends the email that carries it
- **THEN** that counts as one effect, and the code is in no record of the step

#### Scenario: Code that would be recorded
- **WHEN** a code or a link has to be kept for a later step
- **THEN** it is not issued as part of another step's send

#### Scenario: Worker killed after a database write
- **WHEN** the worker is killed right after a step wrote the database, and starts again
- **THEN** the write is applied once and the step's result is the one of the first run

### Requirement: Every workflow ends by a deadline
Every workflow SHALL have a deadline. Taking a run up again SHALL NOT depend on the time it happens: a run taken up after the deadline of something it started SHALL continue with what it recorded.

#### Scenario: A failure that never passes
- **WHEN** a step of an email workflow still fails with Unavailable 24 hours after the workflow started
- **THEN** the workflow stops and is reported for an admin

#### Scenario: Replayed after a deadline
- **WHEN** a workflow that started another workflow with a deadline is taken up again after that deadline
- **THEN** it continues with its next step

### Requirement: The record of a failure holds no secret
What is kept of a failed step SHALL name the failure's code and the external request's id, and SHALL NOT hold a payment client secret, a token, a verification code or a link.

#### Scenario: Payment provider error
- **WHEN** the payment provider answers an error that carries the payment's client secret
- **THEN** the kept failure does not contain it

### Requirement: The worker starts only with what it sends with
Outside local development, the workflow worker SHALL NOT start when email verification is not configured.

#### Scenario: Verification key missing in production
- **WHEN** the workflow worker starts in production without the email verification settings
- **THEN** it fails to start and names the missing setting

### Requirement: A step that runs again repeats no record and no email
A step that runs again after its process stopped SHALL NOT store a second Notification for the same request. Every email a process sends SHALL be sent through EmailUseCase.Send, so a step that runs again sends no second email. A push sent by that step MAY be sent again; the device shows it in place of the earlier one.

#### Scenario: Worker killed after the Notification was stored
- **WHEN** the workflow worker is killed after a delivery stored its Notification and before the delivery finished, and starts again
- **THEN** one Notification exists for the delivery and the push is sent

#### Scenario: Worker killed after the email was accepted
- **WHEN** the workflow worker is killed after the email of a refunded Order was accepted and before that was recorded, and starts again
- **THEN** the fan receives one email

#### Scenario: Two requests
- **WHEN** a fan asks for a passkey registration link twice
- **THEN** each request sends its own email
