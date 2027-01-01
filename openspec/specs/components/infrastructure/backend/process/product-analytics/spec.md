# components/infrastructure/backend/process/product-analytics Specification

## Purpose
Whose use of the fan app counts in product analytics. The team and the automated tests use the same app as the fans, and a pre-release is looked at on the preview hostname; their events are recorded, and every figure about fans leaves them out. An **internal person** is a person in product analytics who is a team member or an automated test, not a fan: the sign-up marks the person (below), and an admin marks by hand one that the sign-up did not, such as an account from before this rule. An **internal email domain** is a configured email domain that only the team and the automated tests use.

## Requirements

### Requirement: A new account of our own is marked as an internal person

When a User is created whose email address is at an internal email domain, product analytics SHALL record the person of that User as an internal person. The domain is compared as a whole and without regard to letter case, and a subdomain is a different domain. The email address itself SHALL NOT be sent. The workflow worker SHALL NOT start outside local development without the internal email domains.

#### Scenario: Account of the team or of an automated test

- **WHEN** a User signs up with an address at an internal email domain
- **THEN** product analytics records the sign-up and marks the person as an internal person, and receives no email address

#### Scenario: Account of a fan

- **WHEN** a User signs up with an address at any other domain, such as one that only ends with the same letters as an internal email domain
- **THEN** product analytics records the sign-up and does not mark the person

#### Scenario: Internal email domains missing

- **WHEN** the workflow worker starts in production without the internal email domains
- **THEN** it does not start and names the missing setting

### Requirement: Figures about fans leave out internal persons and hosts without fans

Every figure that counts fans SHALL leave out all events of an internal person, those from before the sign-up included, and all events sent from a page that is not on the production hostname of the fan app: the preview hostname or a local build. Events that state no hostname, such as those of the backend and of a notification, SHALL be counted.

#### Scenario: What an internal person did before the sign-up

- **WHEN** a team member looks at Welcome signed out and then signs up, and is marked as an internal person
- **THEN** neither the visit, which the sign-up joined to the account (`components/infrastructure/fan/web/global/analytics`), nor the sign-up is counted

#### Scenario: A visit to the preview

- **WHEN** someone opens the Timetable on the preview hostname
- **THEN** the visit is not counted

#### Scenario: Opened notification

- **WHEN** a fan opens a notification, whose event states no hostname
- **THEN** the opening is counted

#### Scenario: Cost for each fan

- **WHEN** the cost for each fan of a month is computed, and in that month two fans and one internal person have events
- **THEN** the cost is divided by two fans

### Requirement: An Organizer and a process are not counted as fans

An event about an Organizer, and an event that no person is behind, such as the report of a search the backend ran, SHALL NOT count as activity of a fan in any figure that counts fans.

#### Scenario: Month with an activated Organizer

- **WHEN** two fans have events in a month, one Organizer is activated and the backend reports its searches
- **THEN** the month has two active fans
