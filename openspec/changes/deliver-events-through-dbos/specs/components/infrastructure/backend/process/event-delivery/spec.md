## ADDED Requirements

### Requirement: A receiver that records in product analytics ends only when the event was accepted

A receiver that records an event in product analytics SHALL end as successful only after product analytics has accepted that event. An event that product analytics refuses SHALL be reported for an admin as a failed delivery. A delay or failure of product analytics SHALL NOT delay any other receiver.

#### Scenario: Product analytics unreachable for an hour

- **WHEN** an Order is paid while product analytics cannot be reached for 1 hour
- **THEN** the confirmation email is sent without waiting, and product analytics records the paid Order once, with the time it was paid, after it can be reached again

#### Scenario: Product analytics refuses an event

- **WHEN** product analytics answers that it refuses the event of one announcement
- **THEN** that delivery is reported for an admin within 5 minutes and is not recorded as successful

### Requirement: Every receiver of an announcement can be run

A process that handles announcements SHALL NOT start when one of the receivers it is responsible for has no code to run. The failure SHALL name the receiver.

#### Scenario: Receiver without code

- **WHEN** a receiver is declared for Follow.Created and the process responsible for it has no code for it
- **THEN** the process does not start and names the receiver

### Requirement: An announcement reaches each of its receivers at least once under one id

Every recorded announcement SHALL be delivered to each of its receivers, also when a backend process stops between recording and delivery. The deliveries to different receivers SHALL be independent: a receiver that fails or waits SHALL NOT keep the announcement from another receiver, and SHALL NOT keep later announcements from any receiver. An announcement recorded alone SHALL NOT wait for the many announcements that one operation recorded together before it. The id an announcement gets when it is recorded SHALL be the id of every delivery of it. Receivers SHALL treat deliveries with the same id as one announcement.

#### Scenario: Process stops before delivery

- **WHEN** a process stops after a change and its announcement were recorded and before the announcement was delivered
- **THEN** the announcement is delivered after the process starts again

#### Scenario: One receiver keeps failing

- **WHEN** an announcement has two receivers, one of them keeps failing, and a second announcement of the same event is recorded
- **THEN** the other receiver handles both announcements without waiting for the failing one

#### Scenario: Paid Order after a large draw

- **WHEN** a draw records the results of 20,000 LotteryEntries, and an Order is paid while their deliveries are still waiting
- **THEN** the receivers of the paid Order start before the waiting results have all been delivered

#### Scenario: Delivered twice

- **WHEN** a receiver's process stops after the receiver acted on an announcement and before that was recorded, and the announcement is delivered to it again with the same id
- **THEN** the receiver's effect exists once, and product analytics records the announcement once

### Requirement: A delivery that does not start is reported

A delivery whose receiver has not started 10 minutes after the announcement was recorded SHALL be reported for an admin, with the receiver, the event and the time it was recorded. This SHALL hold for the receivers of every process that handles announcements, also when the process that runs them does not run at all. While no workflow worker runs, the report SHALL say so instead of naming the deliveries.

#### Scenario: Series image process stopped

- **WHEN** the series image process is stopped for 10 minutes after a SeriesImage was attached to a Series
- **THEN** an admin is alerted with the receiver, the event and the time it was recorded, and the image is processed once the process runs again

#### Scenario: Workflow worker stopped

- **WHEN** no workflow worker runs for longer than 10 minutes
- **THEN** an admin is alerted that no workflow worker reports

## MODIFIED Requirements

### Requirement: An announcement is recorded with its fact

An entity behavior that announces SHALL record, together with the change it announces, one delivery of the announcement for each of its receivers: the change and all the deliveries are stored, or none is. A behavior that finds its change already made SHALL change nothing and announce nothing. No announcement SHALL be made without a stored change.

#### Scenario: Change and announcement together

- **WHEN** an operation stores a change and records its announcement
- **THEN** the change is stored and its announcement is delivered to each of its receivers

#### Scenario: Announcement cannot be recorded

- **WHEN** the announcement of a change cannot be recorded
- **THEN** the operation fails and the change is not stored

#### Scenario: Change undone

- **WHEN** an operation records an announcement and its change is then undone
- **THEN** no receiver acts on the announcement

#### Scenario: Change already made

- **WHEN** a retried call, a repeated delivery or a workflow step that runs again calls an operation whose change is already stored
- **THEN** nothing is changed and nothing is announced

### Requirement: A delivery that fails for the moment is delivered again

When a receiver's handling of an announcement fails with Unavailable or DeadlineExceeded, it SHALL be tried again, first after 1 second and then at doubling intervals of at most 1 hour, until it succeeds or fails with something else, for at most 7 days. A handling that fails with anything else, or still fails after 7 days, SHALL be reported for an admin within 5 minutes and SHALL stay recorded until an admin runs it again or deletes it. Starting a workflow while the database cannot be reached SHALL fail with Unavailable.

#### Scenario: Database unreachable for an hour

- **WHEN** a paid Order is announced and starting its confirmation fails for 1 hour because the database cannot be reached
- **THEN** the confirmation starts once the database answers again, and one confirmation email is sent

#### Scenario: Handling times out

- **WHEN** a receiver's handling of an announcement fails with DeadlineExceeded
- **THEN** the announcement is delivered to that receiver again and is not reported

#### Scenario: Announcement that cannot be read

- **WHEN** an announcement that names no record is delivered
- **THEN** the delivery is reported for an admin within 5 minutes, and an admin can run it again

## REMOVED Requirements

### Requirement: An announcement is delivered at least once under one id

**Reason**: The deliveries of one announcement are independent, so one failing delivery no longer precedes another.

**Migration**: replaced by "An announcement reaches each of its receivers at least once under one id".

### Requirement: An announcement that cannot be delivered is reported

**Reason**: There is no message broker that can be unreachable; a delivery waits only for the process that runs its receiver.

**Migration**: replaced by "A delivery that does not start is reported".
