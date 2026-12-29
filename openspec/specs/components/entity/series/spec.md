# Series

## Purpose

A Series groups the Events of one engagement — a tour, a single-venue run, or a festival — and owns what they share: title, type and source page. The Events of a first-party Series are those that belong to it and those whose EventDraft belongs to it. A Series authored by an Organizer (first-party) also carries a description, a cover image and a visibility; a Series found by discovery has none of these. A first-party Series stores no publish state of its own: its publish state is derived from its Events (PUBLISHED when one is PUBLISHED, else CANCELLED when one is CANCELLED, else DRAFT), and each Event is published or cancelled on its own.

| attribute | meaning | constraint |
|-----------|---------|------------|
| id | series identifier | required |
| title | shared title (tour, show or festival name) | required, 1–255 characters |
| type | TOUR, SINGLE or FESTIVAL | required |
| source page | official page for the engagement | optional; a URI of at most 2048 characters |
| organizer | owning Organizer | optional; present exactly when the Series is first-party |
| description | Organizer-written body text | optional, 1–10000 characters; first-party only |
| cover image | current cover SeriesImage | optional; first-party only |
| visibility | PUBLIC or UNLISTED | first-party only |
| share token | token that opens an UNLISTED Series | present only on a published UNLISTED Series; never shown on reads |

```mermaid
erDiagram
  Series ||--o{ Event : "groups"
  Series ||--o{ EventDraft : "will publish"
  Organizer |o--o{ Series : "authors"
  Series |o--o| SeriesImage : "has cover"
  Series ||--o{ ConcertCandidate : "holds pending"
  Series ||--o{ TicketSale : "sells through"
```

## Requirements

### Requirement: Series type

A Series' type SHALL be TOUR (events at several venues by the same performers under one name), SINGLE (one venue over one or more consecutive days) or FESTIVAL (a multi-performer event). A Series found by discovery SHALL be TOUR or SINGLE; FESTIVAL is set only by an Organizer.

#### Scenario: Unspecified type is invalid
- **WHEN** a Series has no type
- **THEN** it is invalid

#### Scenario: Discovered standalone show
- **WHEN** discovery finds a standalone show spanning two days at one venue
- **THEN** its Series type is SINGLE

### Requirement: Every event belongs to one series

An Event in the catalog SHALL belong to exactly one Series, and an EventDraft to exactly one first-party Series, which may be another than the Event's own until it is published. The Events of a first-party Series are the Events that belong to it and the Events whose EventDraft belongs to it. A Series' title and source page SHALL be shared by all its Events.

#### Scenario: Tour with three stops
- **WHEN** a tour has three stops on different dates and venues
- **THEN** one Series holds the title and source page, and each stop is an Event of that Series

#### Scenario: Discovered event being prepared
- **WHEN** an Event of the discovered Series D has an EventDraft of the Organizer's Series S
- **THEN** fans see it under D's title, and S's Organizer sees it among the Events of S

### Requirement: Share token only on an unlisted series

A share token SHALL exist only on a published first-party Series whose visibility is UNLISTED, and it SHALL never be part of what a Series read returns. A Series SHALL take a first share token only when its visibility is UNLISTED and it has no share token yet; a Series that is not UNLISTED, a discovered Series included, or that already has a share token SHALL be refused a first share token with FailedPrecondition.

#### Scenario: Public series has no token
- **WHEN** a first-party Series is PUBLISHED with visibility PUBLIC
- **THEN** it has no share token

#### Scenario: Unlisted series without a token
- **WHEN** a first-party Series whose visibility is UNLISTED has no share token
- **THEN** it can take a first share token

#### Scenario: Public series offered a first token
- **WHEN** a first-party Series whose visibility is PUBLIC is offered a first share token
- **THEN** it is refused with FailedPrecondition

#### Scenario: Unlisted series that has a token
- **WHEN** an UNLISTED Series that has the token T1 is offered a first share token
- **THEN** it is refused with FailedPrecondition

### Requirement: Which series' events have a concert page

An Event of a Series SHALL have a concert page exactly when the Series is first-party, its visibility is PUBLIC, and the Event is PUBLISHED or CANCELLED. A Series SHALL have a concert page when at least one of its Events has one. An Event of a discovered Series, a DRAFT Event and an Event of an UNLISTED Series SHALL have no concert page. Unlike public visibility, a CANCELLED Event keeps its concert page, so a shared link still explains that the concert is 中止 (cancelled).

#### Scenario: Published public series

- **WHEN** an Event of a first-party Series with visibility PUBLIC is PUBLISHED
- **THEN** the Event has a concert page

#### Scenario: Cancelled public series

- **WHEN** an Event of a first-party Series with visibility PUBLIC is CANCELLED
- **THEN** the Event has a concert page, while it is not publicly visible

#### Scenario: Unlisted series

- **WHEN** an Event of a first-party Series with visibility UNLISTED is PUBLISHED
- **THEN** the Event has no concert page

#### Scenario: Draft series

- **WHEN** an Event of a first-party Series is DRAFT, even while another Event of the Series is PUBLISHED
- **THEN** the DRAFT Event has no concert page

#### Scenario: Discovered series

- **WHEN** a Series has no Organizer
- **THEN** its Events have no concert page

### Requirement: Publish state is derived from the events

A first-party Series SHALL have no publish state of its own. Its publish state SHALL be derived from its Events: PUBLISHED when at least one Event is PUBLISHED; CANCELLED when no Event is PUBLISHED and at least one is CANCELLED; DRAFT when every Event is DRAFT. A discovered Series SHALL have no publish state.

#### Scenario: Published tour with a draft date
- **WHEN** a first-party Series has two PUBLISHED Events and one DRAFT Event
- **THEN** its publish state is PUBLISHED

#### Scenario: One date cancelled
- **WHEN** a first-party Series has one PUBLISHED Event and one CANCELLED Event
- **THEN** its publish state is PUBLISHED

#### Scenario: Every published date cancelled
- **WHEN** a first-party Series has two CANCELLED Events and one DRAFT Event
- **THEN** its publish state is CANCELLED

#### Scenario: Only drafts
- **WHEN** every Event of a first-party Series is DRAFT
- **THEN** its publish state is DRAFT

#### Scenario: Discovered series has no publish state
- **WHEN** a Series has no Organizer
- **THEN** it has no publish state

### Requirement: What can change after publish

While every Event of a first-party Series is DRAFT, all of its authored attributes and its performers SHALL be changeable. Once the Series has a PUBLISHED or CANCELLED Event, its title, description, cover image and performers SHALL remain changeable, and its type, source page and visibility SHALL NOT change.

#### Scenario: Title corrected after publish
- **WHEN** a Series has a PUBLISHED Event
- **THEN** its title, description, cover image and performers can change

#### Scenario: Visibility fixed after publish
- **WHEN** a Series has a PUBLISHED Event
- **THEN** its type, source page and visibility cannot change

#### Scenario: Draft series is fully editable
- **WHEN** every Event of a Series is DRAFT
- **THEN** its type, visibility and performers can change

### Requirement: A first-party series leaves with its last event

When the removal of Events leaves a Series with no Event, the Series SHALL be removed with them if it is first-party, and SHALL remain if it was found by discovery.

#### Scenario: First-party series left empty
- **WHEN** the removal of Events leaves a first-party Series with no Event
- **THEN** the Series is removed with them

#### Scenario: Discovered series left empty
- **WHEN** the removal of Events leaves a discovered Series with no Event
- **THEN** the Series remains

#### Scenario: Series with events left
- **WHEN** a first-party Series still has an Event after the removal
- **THEN** the Series remains

### Requirement: Same tour title

Two Series titles SHALL be the same tour title when they are equal once full-width and half-width forms are folded to one form (a half-width katakana and its voicing mark become one katakana), CJK radicals are replaced by their ideographs (see Venue, "CJK radicals in a listed venue name"), the case of Latin-script letters is ignored, and every character that is neither a letter nor a number is removed. Numbers of every form SHALL be kept as they are. No other rule SHALL make two titles the same.

#### Scenario: Quotation marks and case differ

- **WHEN** one title is "2026 LE SSERAFIM TOUR 'PUREFLOW'" and the other is "2026 LE SSERAFIM TOUR “PUREFLOW”"
- **THEN** they are the same tour title

#### Scenario: Full-width letters

- **WHEN** one title is "ＡＲＥＮＡ ＴＯＵＲ ２０２６" and the other is "Arena Tour 2026"
- **THEN** they are the same tour title

#### Scenario: Half-width voiced katakana

- **WHEN** one title is "ｶﾞｰﾃﾞﾝ TOUR" and the other is "ガーデン TOUR"
- **THEN** they are the same tour title

#### Scenario: Accented Latin letters in another case

- **WHEN** one title is "CAFÉ TOUR" and the other is "café tour"
- **THEN** they are the same tour title

#### Scenario: Sequel numbered with a Roman numeral

- **WHEN** one title is "ARENA TOUR Ⅰ" and the other is "ARENA TOUR Ⅱ"
- **THEN** they are not the same tour title

#### Scenario: Roman numeral is not the same as its letters

- **WHEN** one title is "TOUR Ⅱ" and the other is "TOUR II"
- **THEN** they are not the same tour title

#### Scenario: Circled numerals differ

- **WHEN** one title is "VOL.①" and the other is "VOL.②"
- **THEN** they are not the same tour title

#### Scenario: Different year

- **WHEN** one title is "ARENA TOUR 2026" and the other is "ARENA TOUR 2027"
- **THEN** they are not the same tour title

#### Scenario: CJK radical in one title

- **WHEN** one title is "⾳楽の⽉" with the radicals U+2FB3 and U+2F49 and the other is "音楽の月" with the ideographs
- **THEN** they are the same tour title
