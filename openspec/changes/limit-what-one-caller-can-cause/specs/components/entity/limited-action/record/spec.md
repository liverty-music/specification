## Purpose

Counts an action against its limits, or refuses it when one of them is used up.

## ADDED Requirements

### Requirement: Record stores an action that fits and refuses one that does not

LimitedAction.Record SHALL take an action, a subject, an amount and the limits. When the action fits within every limit, it SHALL store the LimitedAction with the current time and return how much more fits, the smallest rest of all its limits. Otherwise it SHALL store nothing and fail with ResourceExhausted. Records of the same action and subject SHALL be judged one after the other, so calls at the same time never pass a limit together.

#### Scenario: Action that fits

- **WHEN** Record is called for an action that fits
- **THEN** the LimitedAction is stored

#### Scenario: Last action that fits

- **WHEN** the limit is 20, 19 are counted and Record is called with the amount 1
- **THEN** it is stored and Record returns that 0 more fit

#### Scenario: Action that does not fit

- **WHEN** Record is called for an action whose limit is used up
- **THEN** it fails with ResourceExhausted and stores nothing

#### Scenario: Ten calls at once

- **WHEN** the limit is 3 and Record is called ten times at the same time for one subject
- **THEN** three succeed and seven fail with ResourceExhausted

### Requirement: A count holds across instances and restarts

Record SHALL count the LimitedActions of every backend process, and a restart of a process SHALL NOT remove any.

#### Scenario: New version released

- **WHEN** a subject has used up a limit and every backend process is replaced by a new version
- **THEN** the next Record for the subject within the time still fails with ResourceExhausted

### Requirement: A LimitedAction is removed when no limit needs it

A LimitedAction older than 30 days, the longest time of a limit, SHALL be removed within 24 hours, and the LimitedActions of a User SHALL be removed with the User.

#### Scenario: Old LimitedAction

- **WHEN** a LimitedAction is 32 days old
- **THEN** it is no longer stored

#### Scenario: User deleted

- **WHEN** a User with PaymentAttempts is deleted
- **THEN** no LimitedAction of that User is left

### Requirement: Record fails when it cannot count

When the store cannot be reached, Record SHALL fail with Unavailable, so that an action is never done without being counted.

#### Scenario: Store unreachable

- **WHEN** the store cannot be reached
- **THEN** Record fails with Unavailable
