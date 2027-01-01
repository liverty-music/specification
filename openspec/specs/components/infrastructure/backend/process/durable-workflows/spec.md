# components/infrastructure/backend/process/durable-workflows Specification

## Purpose
How a backend workflow, a business process written as ordered steps, survives a stopped process, which process runs it and when that process is ready, how its failures are retried and reported, how long its records are kept, and how little waiting for work costs the database.

## Requirements

### Requirement: A started workflow resumes after a stop

A workflow that was started SHALL run to its end even when the process running it stops. When that process starts again, the workflow SHALL continue with the step after its last completed one; a completed step SHALL NOT run again, and its recorded result SHALL be used instead. Starting a workflow again with the id of one that exists SHALL NOT start a second run: the caller SHALL get the existing run, and its result where the caller may read results.

#### Scenario: Worker stops between two steps
- **WHEN** the workflow worker stops after the first of two steps of a workflow completed and starts again
- **THEN** the workflow runs only its second step and ends

#### Scenario: Same workflow started twice
- **WHEN** two instances of the fan API start a workflow with the same id at the same time
- **THEN** it runs once and both get its result

### Requirement: A stopping worker records running steps that end within 20 seconds

A workflow worker that is stopping SHALL start no further step and SHALL record each running step that ends within 20 seconds, so that step does not run again and its effect, such as an email, is not repeated. A step still running after that, or running when the process is killed without a stop, runs again.

#### Scenario: Worker stops while a step runs
- **WHEN** the workflow worker is told to stop while a step that sends a message runs, and the step ends within 20 seconds
- **THEN** its result is recorded, no further step starts, and the next worker continues with the following step without sending the message again

### Requirement: Only the workflow worker runs workflows

The workflow worker SHALL be the only backend process that runs workflows, their queues and their schedules, and at most one workflow worker SHALL run at a time, also while it is redeployed. API servers and jobs SHALL only start workflows; only the fan API and the admin console API also wait for their results.

#### Scenario: Worker redeployed
- **WHEN** the workflow worker is redeployed while a workflow is waiting between two steps
- **THEN** the old worker stops before the new one starts, and the new one continues the workflow

#### Scenario: API server restarts
- **WHEN** an API server that started a workflow restarts while the workflow runs
- **THEN** the workflow keeps running in the workflow worker

### Requirement: The workflow worker is ready only once it runs workflows

The workflow worker SHALL report ready only after it has connected to the database and started running its queues and schedules. Its liveness check SHALL report alive whenever the process can answer it, whether or not the database is reachable.

#### Scenario: Database unreachable at start
- **WHEN** the workflow worker starts while the database is unreachable for 3 minutes
- **THEN** it reports not ready, keeps trying, stays alive, and reports ready once it runs its queues and schedules

### Requirement: Transient failures are retried; a workflow that cannot finish is reported

A step that fails with Unavailable or DeadlineExceeded SHALL be tried again, first after 1 second and then at doubling intervals of at most 1 hour, until it succeeds or the workflow's deadline passes; a send of an email SHALL first wait 1 minute. A workflow SHALL be reported for an admin within 5 minutes, and SHALL stay reported until an admin resumes or deletes it, when it ends with any other error, when its process stopped during it more than 100 times, or when it passes its deadline.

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

### Requirement: A business outcome is a result of the workflow, not a failure

A business outcome, such as a card that can no longer be charged, SHALL be a result of the workflow, not a failure.

#### Scenario: Card that can no longer be charged
- **WHEN** a step of a workflow finds that a card can no longer be charged
- **THEN** that is a result of the workflow, not a failure

### Requirement: Workflow records are kept for 30 days

Once a day, the records of every workflow that ended successfully and was started more than 30 days before SHALL be deleted. A workflow that has not ended, or that is reported for an admin, SHALL NOT be deleted by this, whatever its age; it is deleted only when an admin resolves it.

#### Scenario: Old finished workflow
- **WHEN** a workflow started 31 days ago and ended successfully
- **THEN** its record is deleted by the next daily run

#### Scenario: Old failed workflow
- **WHEN** a workflow started 31 days ago ended with an unexpected error and no admin has resolved it
- **THEN** its record is kept and it is still reported for an admin

#### Scenario: Workflow still waiting
- **WHEN** a workflow started 40 days ago is still waiting
- **THEN** its record is kept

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
A step whose action failed SHALL fail; it SHALL NOT end as successful with the failure only logged or returned as a value. The one exception to the first sentence is a paid ticket sale search that a fan's tracking started (TicketSale.DiscoverOnTracking): when it fails for good, its run SHALL end with the failure as its result, because the daily run searches the same series again.

#### Scenario: A send fails for good
- **WHEN** the email provider refuses a send
- **THEN** the workflow ends with that failure and is reported for an admin

### Requirement: A step has at most one effect outside the product database
A step SHALL have at most one effect outside the product database, apart from reads, and a step that writes the product database SHALL make no such effect. Issuing a verification code or a link that the email of the same step carries, and that is not recorded, is part of that send.

#### Scenario: Code carried by the step's email
- **WHEN** a step issues a verification code and sends the email that carries it
- **THEN** that counts as one effect, and the code is in no record of the step

#### Scenario: Code that would be recorded
- **WHEN** a code or a link has to be kept for a later step
- **THEN** it is not issued as part of another step's send

### Requirement: A step that writes the product database is applied exactly once
A step that writes the product database SHALL be applied exactly once, also when it is run again.

#### Scenario: Worker killed after a database write
- **WHEN** the worker is killed right after a step wrote the database, and starts again
- **THEN** the write is applied once and the step's result is the one of the first run

### Requirement: Every workflow ends by a deadline
Every workflow SHALL have a deadline. Taking a run up again SHALL NOT depend on the time it happens: a run taken up after the deadline of something it started SHALL continue with what it recorded.

#### Scenario: A failure that never passes
- **WHEN** a step of an email workflow, other than the one for an EmailVerification, still fails with Unavailable 24 hours after the workflow started
- **THEN** the workflow stops and is reported for an admin

#### Scenario: Replayed after a deadline
- **WHEN** a workflow that started another workflow with a deadline is taken up again after that deadline
- **THEN** it continues with its next step

#### Scenario: Email of an EmailVerification
- **WHEN** a step of the workflow that emails an EmailVerification still fails with Unavailable when the EmailVerification is 1 hour old
- **THEN** the workflow stops and is reported for an admin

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

### Requirement: Waiting for work costs the database little

The workflow worker SHALL look for new work in a queue more often than about once a second only when a person waits for the workflows of that queue. What the periodic report of what an admin must look at reads SHALL NOT grow with the number of workflows that have ended successfully.

#### Scenario: No announcement waits
- **WHEN** no announcement waits for its delivery
- **THEN** the workflow worker reads the queue of the announcements, and the queue of the receivers that start a workflow or write the database, about once a second each

#### Scenario: Report beside 30 days of ended workflows
- **WHEN** the periodic report looks for deliveries that have not started, beside the records of 30 days of ended workflows
- **THEN** it reads the workflows that have not ended, and no more of the ended ones than the last that each queue started

### Requirement: The fan API and the workflow worker start only with the key of the codes

Outside local development, neither the fan API nor the workflow worker SHALL start without the secret key the codes of an EmailVerification follow from: the fan API could check no code, and the workflow worker could email none.

#### Scenario: Key missing in the fan API

- **WHEN** the fan API starts in production without that key
- **THEN** it fails to start and names the missing setting

#### Scenario: Key missing in the workflow worker

- **WHEN** the workflow worker starts in production without that key
- **THEN** it fails to start and names the missing setting
