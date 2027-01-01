## ADDED Requirements

### Requirement: Calls that change something have a lower limit per user

The fan API SHALL limit the calls of a signed-in fan that change something to a burst of 120 and 12 more per minute, both configurable per environment. A call over the limit SHALL be refused with ResourceExhausted and a `Retry-After` header.

#### Scenario: Guest data merged at sign-up

- **WHEN** a fan signs up with 30 follows and 30 hype levels made as a guest, which the app sends in 60 calls
- **THEN** every call is served

#### Scenario: Same change over and over

- **WHEN** a fan changes the hype of one artist 200 times within one minute
- **THEN** at most 132 calls are served and the others are refused with ResourceExhausted and a `Retry-After` header

### Requirement: Calls that only read do not count as changes

A call SHALL count as changing something unless its method is declared as only reading. Calls of the organizer, admin and reception APIs SHALL NOT be counted by this limit.

#### Scenario: Reading goes on

- **WHEN** a fan has used up the limit on calls that change something and opens the Timetable
- **THEN** the calls that only read are served

#### Scenario: Method without a declaration

- **WHEN** a method is not declared as only reading
- **THEN** its calls are counted

#### Scenario: Reception at the door

- **WHEN** a member scans 300 tickets in 10 minutes
- **THEN** no scan is refused by this limit
