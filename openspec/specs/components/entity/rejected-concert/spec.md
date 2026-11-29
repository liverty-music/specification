# Rejected Concert

## Purpose

A RejectedConcert entry is an append-only record of a concert candidate an admin dropped, used to analyse the quality of concert discovery and to keep discovery from staging the same listing again. Only a corrected listing is staged again.

| attribute | meaning | constraint |
|-----------|---------|------------|
| id | entry identifier | required |
| artist | the Artist it was discovered for, held by value | required |
| artist name | the Artist's name when it was rejected | required |
| title | title as discovered | required |
| local date | calendar date | required |
| start time | start as discovered | optional, a time of day at the venue |
| open time | doors open as discovered | optional, a time of day at the venue |
| listed venue name | venue text as discovered | required |
| admin area | admin area as discovered | optional |
| time zone | the venue's IANA time zone as discovered | optional |
| source page | where it was found | optional |
| resolved place id | resolved venue's place identity | optional |
| reason | why it was dropped | required |
| reviewed by | identity of the reviewing admin | optional |
| reject time | when it was dropped | required |

```mermaid
erDiagram
  Artist ||--o{ RejectedConcert : "identifies by value"
```

## Requirements

### Requirement: The log is append-only

A RejectedConcert entry SHALL never be changed or removed once written, and SHALL survive the removal of the Artist it names.

#### Scenario: Artist removed later
- **WHEN** an Artist named in an entry is removed
- **THEN** the entry still holds the artist identifier and artist name

### Requirement: Same listing

A found event SHALL be the same listing as a RejectedConcert entry when it is for the entry's Artist, on the entry's local date, at the same listed venue (see Venue, "Same listed venue") and at the same start time, two unknown start times counting as the same. Title, open time, admin area, time zone, source page, resolved place id and reason SHALL play no part.

#### Scenario: Identical listing
- **WHEN** an entry lists "【振替公演】仙台GIGS" on 2027-01-25 at 19:00 and an event is found for the same Artist with the same name, date and start time
- **THEN** the event is the same listing as the entry

#### Scenario: Name differs only in spacing or case
- **WHEN** an entry lists "Zepp Haneda" with no start time and an event is found for the same Artist on the same date listing "ZEPP HANEDA" with no start time
- **THEN** the event is the same listing as the entry

#### Scenario: Start time announced later
- **WHEN** an entry has no start time and an event is found for the same Artist, name and date starting at 18:00
- **THEN** the event is not the same listing

#### Scenario: Another venue
- **WHEN** an entry lists "Zepp Namba" and an event is found for the same Artist on the same date listing "Zepp Osaka Bayside"
- **THEN** the event is not the same listing

#### Scenario: Another Artist
- **WHEN** an event matches an entry in name, date and start time but is found for another Artist
- **THEN** the event is not the same listing
