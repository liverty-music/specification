## MODIFIED Requirements

### Requirement: Novelty by date, venue and wall-clock start

FilterNewSeries SHALL compare events by local date and listed venue name, two names being the same listed venue (see Venue, "Same listed venue"), and within the same date and venue SHALL treat start time asymmetrically:
- an event with no start time is known when anything is known at that date and venue;
- an event with a start time, a time of day at the venue, is known only when that exact start time is known there, so a start time announced after an unknown-start Concert is kept.

Existing Concerts without a listed venue name SHALL be ignored. Events with a blank listed venue name SHALL be dropped. Each event kept SHALL count as known for the events after it. Title, open time, source page and admin area SHALL play no part.

#### Scenario: Same wall-clock start

- **WHEN** an existing Concert starts at 18:00 and a discovered event at the same date and venue starts at 18:00
- **THEN** the event is dropped

#### Scenario: Unknown start next to a known start

- **WHEN** an existing Concert starts at 18:00 and a discovered event at the same date and venue has no start time
- **THEN** the event is dropped

#### Scenario: Start time announced later

- **WHEN** an existing Concert has no start time and a discovered event at the same date and venue starts at 18:00
- **THEN** the event is kept

#### Scenario: Matinee next to an evening show

- **WHEN** an existing Concert starts at 18:00 and a discovered event at the same date and venue starts at 13:00
- **THEN** the event is kept

#### Scenario: Venue name drift

- **WHEN** an existing Concert lists "大阪・フェスティバルホール" and a discovered event at the same date and start lists "フェスティバルホール"
- **THEN** the event is dropped

#### Scenario: Letter case and spacing differ

- **WHEN** an existing Concert lists "Zepp Haneda" and a discovered event at the same date and start lists "ZEPP HANEDA"
- **THEN** the event is dropped

#### Scenario: Same date, different venue

- **WHEN** two discovered events share a date at different venues and nothing is known there
- **THEN** both are kept

#### Scenario: Duplicate within the batch

- **WHEN** two discovered events have the same date, venue and start time and nothing is known there
- **THEN** only the first is kept

#### Scenario: Legacy concert without listed name

- **WHEN** an existing Concert has no listed venue name
- **THEN** it drops no discovered event

## ADDED Requirements

### Requirement: A known event is kept beside a new one on its date

An event already known among the existing Concerts SHALL still be kept when the batch has a new event on the same local date, so that whoever decides about the new event can see that the same search listed both.

#### Scenario: Both shows of a day listed

- **WHEN** an existing Concert starts at 13:00 and the batch lists events at 13:00 and 18:00 at the same date and venue
- **THEN** both events are kept
