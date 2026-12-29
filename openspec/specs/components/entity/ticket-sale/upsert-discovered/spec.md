# components/entity/ticket-sale/upsert-discovered Specification

## Purpose
UpsertDiscovered stores a sale found by discovery as a discovered TicketSale. It updates the known discovered sale with the same series, method and start date (each sale's date read in its own time zone), or creates a new one, and reports whether the sale was inserted, updated or skipped, together with its id.

## Requirements

### Requirement: UpsertDiscovered never removes a sale

UpsertDiscovered SHALL only create or update sales; a sale SHALL never be removed because a later discovery did not include it.

#### Scenario: Sale no longer discovered
- **WHEN** a series has a stored discovered sale and a later discovery for the series returns no sales
- **THEN** the stored sale remains unchanged

### Requirement: A sale without a known start or end is skipped

UpsertDiscovered SHALL store nothing for a discovered sale whose start time or end time is unknown, which is not storable (TicketSale, "A discovered sale is stored only with a start and an end time"), and SHALL return Skipped with no id and no error.

#### Scenario: Unknown start
- **WHEN** UpsertDiscovered receives a discovered sale with no start time
- **THEN** nothing is stored and UpsertDiscovered returns Skipped without an error

#### Scenario: First-come sale until sold out
- **WHEN** UpsertDiscovered receives a discovered FirstCome sale with no end time
- **THEN** nothing is stored and UpsertDiscovered returns Skipped without an error

### Requirement: UpsertDiscovered rejects a sale without a valid series or name

UpsertDiscovered SHALL fail with InvalidArgument when the discovered sale names no series, has no name, has no time zone, or breaks the TicketSale rules for a discovered sale. It SHALL fail with FailedPrecondition when the named series does not exist or has an Organizer, or when an event it names is an event of another series.

#### Scenario: No series
- **WHEN** UpsertDiscovered receives a discovered sale without a series
- **THEN** it fails with InvalidArgument and stores nothing

#### Scenario: No name
- **WHEN** UpsertDiscovered receives a discovered sale without a name
- **THEN** it fails with InvalidArgument and stores nothing

#### Scenario: No time zone
- **WHEN** UpsertDiscovered receives a discovered sale opening on 1 November 12:00 without a time zone
- **THEN** it fails with InvalidArgument and stores nothing

#### Scenario: Unknown series
- **WHEN** UpsertDiscovered receives a discovered sale for a series that does not exist
- **THEN** it fails with FailedPrecondition and stores nothing

#### Scenario: Series of an Organizer
- **WHEN** UpsertDiscovered receives a discovered sale for a series that an Organizer owns
- **THEN** it fails with FailedPrecondition and stores nothing

#### Scenario: Event of another series
- **WHEN** UpsertDiscovered receives a discovered sale whose series is A and which names an event of series B
- **THEN** it fails with FailedPrecondition and stores nothing

### Requirement: UpsertDiscovered leaves out events that no longer exist

An event that no longer exists SHALL be left out of a new sale by UpsertDiscovered, and a new sale that named events and has none left SHALL be skipped, because a sale for no event would reach nobody.

#### Scenario: Event gone during the search
- **WHEN** UpsertDiscovered receives a new discovered sale naming events X and Y, and Y was merged away or deleted while the search ran
- **THEN** it stores the sale naming X only
- **AND** when X is gone too, it skips the sale and stores nothing
- **AND** a series-wide sale is stored series-wide whatever events the series has
- **AND** a known sale found again with an event that is gone is still updated

### Requirement: Same series, method and start date is one discovered sale

UpsertDiscovered SHALL treat a discovered sale as the known discovered sale that has the same series and method and a start time on the same calendar day, each sale's start date being the date of its local start date-time in its own time zone.

#### Scenario: Late-evening sale abroad keeps its date
- **WHEN** a lottery stored as opening on 1 November 23:30 Asia/Taipei, which is 2 November in Japan time, is discovered again as opening on 1 November 22:30 Asia/Taipei, which is 1 November in Japan time
- **THEN** UpsertDiscovered updates that sale to open at 22:30 and returns Updated with its id
- **AND** no second sale is created

#### Scenario: Different start dates stay separate
- **WHEN** a series has a stored lottery opening on 5 October and a lottery opening on 10 November is discovered
- **THEN** UpsertDiscovered creates a new sale and returns Inserted with the new id

#### Scenario: Different methods on one day stay separate
- **WHEN** a series has a stored lottery opening on 5 October and a first-come sale opening on 5 October is discovered
- **THEN** UpsertDiscovered creates a new sale and returns Inserted

### Requirement: A match takes the discovered name and times

When a discovered sale matches a known one by series, method and start date, UpsertDiscovered SHALL replace the name, time zone, start time and end time with the discovered values.

#### Scenario: Re-discovery with a corrected time
- **WHEN** a lottery stored as opening on 5 October 16:00 Asia/Tokyo is discovered again as opening on 5 October 18:00 Asia/Tokyo
- **THEN** UpsertDiscovered updates that sale to open at 18:00 and returns Updated with its id
- **AND** no second sale is created

#### Scenario: Re-discovery with a new name
- **WHEN** a stored lottery named 先行抽選 is discovered again on the same start date named オフィシャル先行
- **THEN** UpsertDiscovered updates the sale's name to オフィシャル先行 and returns Updated

### Requirement: A match keeps a stored result date unless it became impossible

When a discovered sale matches a known one by series, method and start date, UpsertDiscovered SHALL replace the result date only when the discovered sale has one, so a stored result date is never removed by a discovery that did not read it; a stored result date that falls before the calendar day of the new end time, in the sale's time zone, SHALL be cleared, because a corrected end time made it impossible.

#### Scenario: Re-discovery adds a result date
- **WHEN** a stored lottery has no result date and is discovered again on the same start date with the result date 3 November
- **THEN** UpsertDiscovered stores the result date 3 November and returns Updated

#### Scenario: Re-discovery without a result date keeps the stored one
- **WHEN** a stored lottery has the result date 3 November and is discovered again on the same start date without a result date
- **THEN** the sale keeps the result date 3 November

#### Scenario: A later end time clears an impossible result date
- **WHEN** a stored lottery ends on 20 October with the result date 22 October and is discovered again on the same start date ending on 25 October, without a result date
- **THEN** the sale ends on 25 October and has no result date

### Requirement: A match keeps its id and events and is Updated

When a discovered sale matches a known one by series, method and start date, UpsertDiscovered SHALL keep the id, series, method, find time, the events the sale names and whether it is series-wide, and return Updated with the existing id; only a stored sale that is for no event takes the discovered events and series-wide attribute instead.

#### Scenario: Re-discovery keeps the events
- **WHEN** a stored lottery names the Miyagi and Kanagawa events and is discovered again on the same start date as series-wide
- **THEN** the sale still names the Miyagi and Kanagawa events, is still not series-wide, and UpsertDiscovered returns Updated

#### Scenario: Re-discovery keeps a series-wide sale
- **WHEN** a stored series-wide lottery is discovered again on the same start date naming the Fukuoka event
- **THEN** the sale is still series-wide and names no event, and UpsertDiscovered returns Updated

### Requirement: A matched sale that is for no event takes the discovered events

A stored sale that a discovered sale matches by series, method and start date and that is for no event, which deleting or merging away its events leaves, SHALL take the events and the series-wide attribute of the discovered sale, so that a sale nobody hears about is not kept as the match for a sale that should reach fans. Such a sale is Updated, so it is deliberately not announced again; the fans tracking its new events receive the reminders still ahead.

#### Scenario: Sale left for no event takes the discovered events
- **WHEN** a stored lottery is for no event because the events it named were deleted, and it is discovered again on the same start date naming the Fukuoka event
- **THEN** the sale now names the Fukuoka event and UpsertDiscovered returns Updated

### Requirement: Without a match a new discovered sale is created

When no known sale matches by series, method and start date, UpsertDiscovered SHALL create a new discovered sale naming the events the discovered sale names, or series-wide when the discovered sale is series-wide, with the result date when the discovered sale has one, a new id and the current time as find time, and return Inserted with the new id.

#### Scenario: New lottery with a result date
- **WHEN** a lottery that matches no stored sale is discovered with the result date 3 November
- **THEN** UpsertDiscovered creates the sale with the result date 3 November and returns Inserted

#### Scenario: New sale names its events
- **WHEN** a lottery that matches no stored sale is discovered naming the series' Miyagi and Kanagawa events
- **THEN** UpsertDiscovered creates the sale naming those two events and returns Inserted

#### Scenario: New series-wide sale
- **WHEN** a lottery that matches no stored sale is discovered as series-wide
- **THEN** UpsertDiscovered creates the sale series-wide, naming no event, and returns Inserted

### Requirement: A created discovered sale is announced with its creation

When UpsertDiscovered creates a discovered sale (Inserted), it SHALL announce the TicketSale as discovered (TicketSale.Discovered), together with the creation: both are stored or neither is. A sale it updates (Updated) or skips (Skipped) SHALL NOT be announced. When the announcement cannot be recorded, UpsertDiscovered SHALL fail with Unavailable and store nothing.

#### Scenario: New sale

- **WHEN** UpsertDiscovered creates a discovered lottery and returns Inserted
- **THEN** one discovered sale is announced, carrying that TicketSale

#### Scenario: Known sale discovered again

- **WHEN** UpsertDiscovered updates a known discovered sale and returns Updated
- **THEN** nothing is announced

#### Scenario: Announcement cannot be recorded

- **WHEN** UpsertDiscovered would create a discovered sale and the announcement cannot be recorded
- **THEN** UpsertDiscovered fails with Unavailable and no sale is stored
