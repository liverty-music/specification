## MODIFIED Requirements

### Requirement: Search removes repeated events

Search SHALL return at most one of the events that repeat one another (DiscoveredSeries, "Repeated discovered events": the same local date, venue name and start time), keeping the first; two events at one venue on one date with different start times SHALL both be returned, and two with no start time SHALL collapse to one. Two venue names SHALL be the same when their normalized forms (see Venue, "Listed venue name normalization") are equal ignoring whitespace, middle-dot variants and Latin letter case; this covers full-width versus half-width characters, compatibility characters (such as the radical ⽇ for 日), middle-dot variants, whitespace and letter case. No other rule, such as a list of renamed venues or a prefecture in parentheses, SHALL make two venue names the same.

#### Scenario: First and second stage kept
- **WHEN** the source lists 2026-08-07 at one venue at 18:00 and at 21:00
- **THEN** Search returns both events

#### Scenario: Identical event listed twice
- **WHEN** the source lists the same date, venue and start time twice
- **THEN** Search returns it once

#### Scenario: Same venue in two notations
- **WHEN** the source lists one date and start time once at "渋谷CLUB QUATTRO" and once at "渋谷 CLUB QUATTRO"
- **THEN** Search returns it once

#### Scenario: Same venue in another letter case
- **WHEN** the source lists one date and start time once at "Zepp Haneda" and once at "ZEPP HANEDA"
- **THEN** Search returns it once

### Requirement: Time zone of each event

Search SHALL return each event's time zone as an IANA time zone name, chosen by the DiscoveredSeries rule "Time zone of a discovered event" from the Area its admin area resolves to: the time zone of its admin area's Area when that Area has one; otherwise the time zone the source implies, when it is one of the time zones of the admin area's country; otherwise none. An event without an admin area SHALL have no time zone.

#### Scenario: Area with one time zone
- **WHEN** the event's admin area is JP-23
- **THEN** its time zone is Asia/Tokyo

#### Scenario: Area without a single time zone
- **WHEN** the event's admin area is US-TX, which has no time zone of its own, and the source implies America/Chicago
- **THEN** its time zone is America/Chicago

#### Scenario: Zone of another country
- **WHEN** the event's admin area is US-TX and the source implies Europe/London
- **THEN** the event has no time zone

#### Scenario: Area unknown
- **WHEN** the event has no admin area
- **THEN** the event has no time zone
