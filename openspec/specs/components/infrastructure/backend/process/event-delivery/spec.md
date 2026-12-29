# components/infrastructure/backend/process/event-delivery Specification

## Purpose
How every backend process announces a fact to the rest of the system and receives one: an announcement is recorded with the change it announces, delivered at least once under one id, handled once by each receiver, and never carries the personal data that must be protected. Work for one receiver is started as a workflow, not announced.

## Requirements

### Requirement: An announcement is recorded with its fact

An entity behavior that announces SHALL record the announcement together with the change it announces: both are stored or neither is. A behavior that finds its change already made SHALL change nothing and announce nothing. No announcement SHALL be made without a stored change.

#### Scenario: Change and announcement together

- **WHEN** an operation stores a change and records its announcement
- **THEN** the change is stored and its announcement is delivered

#### Scenario: Announcement cannot be recorded

- **WHEN** the announcement of a change cannot be recorded
- **THEN** the operation fails and the change is not stored

#### Scenario: Change undone

- **WHEN** an operation records an announcement and its change is then undone
- **THEN** no receiver acts on the announcement

#### Scenario: Change already made

- **WHEN** a retried call, a redelivered announcement or a workflow step that runs again calls an operation whose change is already stored
- **THEN** nothing is changed and nothing is announced

### Requirement: An announcement never carries the ticket-face identity details or push credentials

An announcement SHALL NOT carry a User's full name, phone number or the display name given by the identity provider, nor a PushSubscription's push address or keys. It MAY carry an email address.

#### Scenario: New push subscription announced

- **WHEN** a PushSubscription is announced
- **THEN** the announcement carries its id, its User and its device family, and neither its push address nor its keys

#### Scenario: New user announced

- **WHEN** a User with a full name, a phone number and a display name from the identity provider is announced
- **THEN** the announcement carries the User's id and email address, and none of the full name, the phone number and the display name

### Requirement: Work for one receiver is started as a workflow

A request for one receiver to do work, with no stored change behind it, SHALL start that receiver's workflow instead of being announced. The workflow SHALL be named after the business key of the request, so a repeated request with the same key starts nothing new. Work that follows a stored change runs from that change's announcement. The request to process a SeriesImage follows a stored change, so it SHALL be announced with that change.

#### Scenario: Same request twice

- **WHEN** the same request, with the same business key, is made twice
- **THEN** the receiver's workflow runs once

#### Scenario: Request for a dedicated process

- **WHEN** a SeriesImage is attached to a Series
- **THEN** the request to process it, naming the Series, is recorded with the SeriesImage and delivered at least once to series image processing

### Requirement: A delivery that fails for the moment is delivered again

When a receiver's handling of an announcement fails with Unavailable or DeadlineExceeded, it SHALL be tried again, first after 1 second and then at doubling intervals of at most 1 hour, until it succeeds or fails with something else, for at most 7 days, or 1 hour for the processing of a SeriesImage, whose cover a member waits for. Starting a workflow while the database cannot be reached SHALL fail with Unavailable.

#### Scenario: Database unreachable for an hour

- **WHEN** a paid Order is announced and starting its confirmation fails for 1 hour because the database cannot be reached
- **THEN** the confirmation starts once the database answers again, and one confirmation email is sent

#### Scenario: Handling times out

- **WHEN** a receiver's handling of an announcement fails with DeadlineExceeded
- **THEN** the announcement is delivered to that receiver again and is not reported

### Requirement: A delivery that fails for good is reported and kept

A receiver's handling of an announcement that fails with anything other than Unavailable or DeadlineExceeded, or still fails after the time it is tried again for (7 days, or 1 hour for the processing of a SeriesImage), SHALL be reported for an admin within 5 minutes and SHALL stay recorded until an admin runs it again or deletes it.

#### Scenario: Announcement that cannot be read

- **WHEN** an announcement that names no record is delivered
- **THEN** the delivery is reported for an admin within 5 minutes, and an admin can run it again

### Requirement: A receiver that records in product analytics ends only when the event was accepted

A receiver that records an event in product analytics SHALL end as successful only after product analytics has accepted that event. An event that product analytics refuses SHALL be reported for an admin as a failed delivery. A delay or failure of product analytics SHALL NOT delay any other receiver.

#### Scenario: Product analytics unreachable for an hour

- **WHEN** an Order is paid while product analytics cannot be reached for 1 hour
- **THEN** the confirmation email is sent without waiting, and product analytics records the paid Order once, with the time it was paid, after it can be reached again

#### Scenario: Product analytics refuses an event

- **WHEN** product analytics answers that it refuses the event of one announcement
- **THEN** that delivery is reported for an admin within 5 minutes and is not recorded as successful

### Requirement: An announcement reaches each of its receivers at least once under one id

Every recorded announcement SHALL be delivered to each of its receivers, also when a backend process stops between recording and delivery. The id an announcement gets when it is recorded SHALL be the id of every delivery of it. Receivers SHALL treat deliveries with the same id as one announcement.

#### Scenario: Process stops before delivery

- **WHEN** a process stops after a change and its announcement were recorded and before the announcement was delivered
- **THEN** the announcement is delivered after the process starts again

#### Scenario: Worker stops between two receivers

- **WHEN** the workflow worker stops after it started the first of two receivers of an announcement, and starts again
- **THEN** both receivers handle the announcement, and the effect of each exists once

#### Scenario: Delivered twice

- **WHEN** a receiver's process stops after the receiver acted on an announcement and before that was recorded, and the announcement is delivered to it again with the same id
- **THEN** the receiver's effect exists once, and product analytics records the announcement once

### Requirement: A waiting delivery does not hold up other receivers or announcements

The deliveries to different receivers SHALL be independent: a receiver that fails or waits SHALL NOT keep the announcement from another receiver, and SHALL NOT keep later announcements from any receiver. An announcement recorded alone SHALL NOT wait for the many announcements that one operation recorded together before it.

#### Scenario: One receiver keeps failing

- **WHEN** an announcement has two receivers, one of them keeps failing, and a second announcement of the same event is recorded
- **THEN** the other receiver handles both announcements without waiting for the failing one

#### Scenario: Paid Order after a large draw

- **WHEN** a draw records the results of 20,000 LotteryEntries, and an Order is paid while their deliveries are still waiting
- **THEN** the receivers of the paid Order start before the waiting results have all been delivered

### Requirement: An announcement of an unknown event waits for a worker that knows it

An announcement of an event that the running workflow worker does not know SHALL wait until a worker that knows it runs, and SHALL NOT count as delivered before that.

#### Scenario: Event newer than the worker

- **WHEN** an API server of a new release announces an event that the workflow worker, still of the previous release, does not know
- **THEN** the announcement is delivered to the receivers of that event once the new worker runs

### Requirement: A delivery that does not start is reported

An announcement that has not been handed to its receivers, or a receiver that has not started, SHALL be reported for an admin when it has been held up for 10 minutes: nothing that waits in the same queue has started in that time, or a workflow worker took it that long ago and does not go on with it. The report SHALL hold the event, the time it was recorded and, for a receiver that has not started, that receiver.

#### Scenario: Event unknown for 10 minutes

- **WHEN** an announcement waits for 10 minutes because the running workflow worker does not know its event
- **THEN** an admin is alerted with the event and the time it was recorded

### Requirement: A long list delivered at the pace of its queue is not reported

A long list of announcements that is being delivered at the pace of its queue SHALL NOT be reported, however long its last announcement waits.

#### Scenario: Large draw that is being delivered

- **WHEN** the result of a draw of 20,000 entries is announced, and its last announcement is handed to its receivers more than an hour later at the pace of the queue
- **THEN** no admin is alerted

### Requirement: With no workflow worker running the report says so

While no workflow worker runs, the report of a held-up delivery SHALL say so instead of naming what waits.

#### Scenario: Workflow worker stopped

- **WHEN** no workflow worker runs for longer than 10 minutes
- **THEN** an admin is alerted that no workflow worker reports
