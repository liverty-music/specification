## ADDED Requirements

### Requirement: A delivery that fails for the moment is delivered again

When a receiver's handling of an announcement fails with Unavailable or DeadlineExceeded, the announcement SHALL be delivered to that receiver again 1 minute later, until the handling succeeds or fails with something else, for as long as the announcement is kept (7 days). Such a failure SHALL NOT set the announcement aside. An announcement whose handling keeps failing with something else SHALL be set aside and reported for an admin. Starting a workflow while the database cannot be reached SHALL fail with Unavailable.

#### Scenario: Database unreachable for an hour

- **WHEN** a paid Order is announced and starting its confirmation fails for 1 hour because the database cannot be reached
- **THEN** the confirmation starts once the database answers again, and one confirmation email is sent

#### Scenario: Handling times out

- **WHEN** a receiver's handling of an announcement fails with DeadlineExceeded
- **THEN** the announcement is delivered to that receiver again 1 minute later and is not set aside

#### Scenario: Announcement that cannot be read

- **WHEN** an announcement that names no record is delivered
- **THEN** it is set aside and an admin is alerted
