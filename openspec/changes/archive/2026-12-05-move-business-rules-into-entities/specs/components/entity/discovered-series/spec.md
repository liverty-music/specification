## ADDED Requirements

### Requirement: Time zone of a discovered event

A discovered event's time zone SHALL be chosen, given the Area its admin area resolves to, the time zone its source implies and the time zones of that Area's country, as the first of these that applies: the Area's own time zone when the Area has one; the time zone the source implies when it is one of the time zones of the Area's country; otherwise none. A discovered event whose admin area resolves to no Area SHALL have neither an admin area nor a time zone.

#### Scenario: Area with one time zone

- **WHEN** a discovered event's admin area resolves to JP-23, whose time zone is Asia/Tokyo
- **THEN** its time zone is Asia/Tokyo

#### Scenario: Area without a single time zone

- **WHEN** a discovered event's admin area resolves to US-TX, which has no time zone of its own, and the source implies America/Chicago
- **THEN** its time zone is America/Chicago

#### Scenario: Zone of another country

- **WHEN** a discovered event's admin area resolves to US-TX and the source implies Europe/London
- **THEN** it has no time zone

#### Scenario: Admin area that resolves to no Area

- **WHEN** a discovered event's admin area resolves to no Area
- **THEN** it has no admin area and no time zone

### Requirement: Repeated discovered events

Two discovered events SHALL repeat one another when they have the same local date, listed venue names that are the same listed venue (Venue, "Same listed venue"), and the same start time, where an unknown start time matches only another unknown start time. Of discovered events that repeat one another, in the order the source lists them, across every DiscoveredSeries of one search, only the first SHALL be kept.

#### Scenario: Identical event listed twice

- **WHEN** the source lists the same date, venue and start time twice
- **THEN** only the first is kept

#### Scenario: Same venue in two notations

- **WHEN** the source lists one date and start time once at "渋谷CLUB QUATTRO" and later at "渋谷 CLUB QUATTRO"
- **THEN** only the event at "渋谷CLUB QUATTRO" is kept

#### Scenario: First and second stage

- **WHEN** the source lists one date at one venue at 18:00 and at 21:00
- **THEN** both are kept

#### Scenario: Two unknown start times

- **WHEN** the source lists one date at one venue twice, both without a start time
- **THEN** only the first is kept

#### Scenario: Unknown start beside a known start

- **WHEN** the source lists one date at one venue once at 18:00 and once without a start time
- **THEN** both are kept
