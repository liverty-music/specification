# Series.GetAuthored

## Purpose

Returns a Series with its derived publish state and every one of its Events, whatever its publish state, each with its own publish state and its performers, as its Organizer authored them.

## Requirements

### Requirement: Every event with its publish state

GetAuthored SHALL return the Series with its cover image and its derived publish state, every Event of the Series whatever its publish state, each with its publish state and whether it is in the catalog, a DRAFT Event with the times, listed venue name, per-account limit and performers of its EventDraft, and the Artists performing at any of those Events. Events SHALL be ordered by date, then start time with unknown start times last. It SHALL fail with NotFound when no Series has the id.

#### Scenario: Draft series read
- **WHEN** a Series with two DRAFT Events is read
- **THEN** both Events are returned as DRAFT and the Series' publish state is DRAFT

#### Scenario: Published tour with a new date
- **WHEN** a Series with two PUBLISHED Events and one DRAFT Event is read
- **THEN** all three Events are returned, each with its own publish state

#### Scenario: Unknown series id
- **WHEN** no Series has the id
- **THEN** GetAuthored fails with NotFound

#### Scenario: Discovered event being prepared
- **WHEN** a Series has the EventDraft at 18:00 of a discovered Event without a start time
- **THEN** the Event is returned as DRAFT, starting at 18:00 and in the catalog
