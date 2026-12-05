# Discovered Series

## Purpose

A DiscoveredSeries is what an external concert search returns for an Artist: one tour or standalone show with its shared title, type and source page, and the discovered events under it, each a single date at a single listed venue. It is not yet a Series; creating concerts from it turns it into one.

| attribute | meaning | constraint |
|-----------|---------|------------|
| title | tour or show name | required for creation; a series without a title is skipped |
| type | TOUR or SINGLE | required |
| source page | the page dedicated to this tour or show | optional |
| events | discovered events | at least 1 |

| discovered event attribute | meaning | constraint |
|----------------------------|---------|------------|
| listed venue name | venue text as the source wrote it | required; a blank name makes the event unusable |
| admin area | code of the first-level Area the venue lies in | optional; absent when unknown |
| time zone | the venue's IANA time zone | optional; absent when unknown, and always without an admin area |
| local date | calendar date | required |
| start time | performance start | optional, a time of day at the venue |
| open time | doors open | optional, a time of day at the venue |

```mermaid
erDiagram
  DiscoveredSeries ||--|{ DiscoveredEvent : "contains"
  DiscoveredSeries ||--o| Series : "becomes"
```

## Requirements

### Requirement: Discovered series type

A DiscoveredSeries SHALL be TOUR when the source presented it as a tour, and SINGLE when it presented a standalone show, whatever the number of its events.

#### Scenario: Tour with one date in range
- **WHEN** a tour has one discovered event
- **THEN** the DiscoveredSeries is TOUR

#### Scenario: Two-day standalone run
- **WHEN** a standalone show runs on two consecutive days at one venue
- **THEN** the DiscoveredSeries is SINGLE

### Requirement: A discovered event becomes a concert

A discovered event SHALL become a Concert under a given Series, Venue and performing Artist, keeping its local date, start time, open time and listed venue name, with that Artist as its only performer.

#### Scenario: Conversion keeps the times
- **WHEN** a discovered event on 2026-09-01 starting 18:00 with doors at 17:00 becomes a Concert
- **THEN** the Concert is on 2026-09-01, starts at 18:00, opens at 17:00 and has the Artist as its only performer

#### Scenario: Unknown start stays unknown
- **WHEN** a discovered event has no start time
- **THEN** the Concert it becomes has no start time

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
