# components/usecase/ticket-sale/discover-for-artist Specification

## Purpose
TicketSaleDiscoveryUseCase.DiscoverForArtist finds the ticket sales that have not closed yet, with the events each is for, for the series of one artist that fans track and that need a search, and stores them as discovered TicketSales. It updates sales already known, creates new ones and records each searched series. TicketSale.UpsertDiscovered announces each newly created sale to the fans tracking the events it is for, and the method returns the number of new sales.

```mermaid
sequenceDiagram
autonumber
participant UC as TicketSaleDiscoveryUseCase.DiscoverForArtist
participant Follow
participant Concert
participant TicketJourney
participant TicketSale
participant TicketSaleSearch
Note over UC: daily at 21:00 Japan time, one artist at a time, or from DiscoverOnTracking
Follow-->>UC: ListAll (each followed artist)
break the artist's activity ended
  Note over UC: return 0
end
UC->>Concert: ListUpcomingByArtist
loop each series of the artist with no Organizer
  UC->>TicketJourney: ListUserIDsTrackingSeries
  UC->>TicketSale: ListBySeries
  UC->>TicketSaleSearch: ListBySeries
end
break no series qualifies, or no official site
  Note over UC: return 0 without searching
end
UC->>TicketSale: SearchPublishedSales "once, every qualifying series"
break the search fails
  Note over UC: fail, store and record nothing, signal the failure
end
loop each discovered sale
  UC->>TicketSale: UpsertDiscovered "a failed one is skipped"
end
loop each searched series
  UC->>TicketSaleSearch: Record
end
Note over UC: sends one ticket sale search completed signal, returns the number Inserted
```

## Requirements

### Requirement: Daily discovery over every followed artist

DiscoverForArtist SHALL run once a day at 21:00 Japan time for each artist that at least one fan follows (Follow.ListAll), one artist at a time.

#### Scenario: Daily run
- **WHEN** the daily discovery time is reached
- **THEN** DiscoverForArtist runs once for each followed artist

### Requirement: Each discovered sale is stored

DiscoverForArtist SHALL pass each discovered sale to TicketSale.UpsertDiscovered. A sale that cannot be stored SHALL be skipped and the remaining sales SHALL still be stored. When the search fails, DiscoverForArtist SHALL fail with the search's error and store nothing.

#### Scenario: One sale cannot be stored
- **WHEN** the search returns three sales and storing the second fails
- **THEN** the first and third sales are stored and DiscoverForArtist succeeds

#### Scenario: Search fails
- **WHEN** TicketSale.SearchPublishedSales fails
- **THEN** DiscoverForArtist fails with that error

### Requirement: A successful search is recorded

When SearchPublishedSales succeeds, DiscoverForArtist SHALL call TicketSaleSearch.Record for every series it searched, with the time of the search, whether or not any sale was found. When the search fails, nothing SHALL be recorded, so the next daily run searches those series again. When recording fails, DiscoverForArtist SHALL fail with that error after storing the discovered sales.

#### Scenario: Search finds nothing
- **WHEN** SearchPublishedSales returns no sales for a searched series
- **THEN** the series' search is recorded and it is not searched again for 10 days

#### Scenario: Search fails with a spend cap
- **WHEN** SearchPublishedSales fails because the spend cap is reached
- **THEN** no search is recorded and the series is searched again on the next daily run

### Requirement: Each search reports its outcome

Every run of DiscoverForArtist that calls SearchPublishedSales SHALL send one "ticket sale search completed" signal for product analytics, under the trace of that run, carrying the artist, what started the run (the daily run or a fan's tracking, as the caller states it), the number of series searched, the number of sales returned, and the number newly stored. A failure to send it SHALL NOT change the run.

#### Scenario: One new sale
- **WHEN** the daily run's search returns 2 sales for 3 series and 1 of them is newly stored
- **THEN** one signal is sent with the trigger daily, 3 series, 2 returned and 1 new

#### Scenario: Run started by tracking
- **WHEN** DiscoverOnTracking runs DiscoverForArtist and the search returns no sale for 1 series
- **THEN** one signal is sent with the trigger tracking, 1 series, 0 returned and 0 new

### Requirement: A failed search is reported with the kind of its error

A failed search of DiscoverForArtist SHALL send the "ticket sale search completed" signal with the outcome failed and the kind of error that failed it (such as deadline exceeded, unavailable or permission denied), or unknown when the error states no kind, and SHALL NOT carry the error's message.

#### Scenario: Search failed for a spent quota
- **WHEN** the search fails because the external service denies it access once its spending quota is spent
- **THEN** one signal is sent with the outcome failed and the error kind permission denied

### Requirement: A series is searched only when it needs a search

DiscoverForArtist SHALL search a series of the artist only when all of these hold:

- It has no Organizer. A first-party Series sells only through its Organizer's own TicketSales.
- TicketJourney.ListUserIDsTrackingSeries returns at least one fan for it.
- It has an upcoming event (Concert.ListUpcomingByArtist).
- No sale returned by TicketSale.ListBySeries for it is not yet over.
- "Ten days between searches of a series" allows it.

#### Scenario: Tracked series with nothing pending
- **WHEN** a fan tracks a series with an upcoming event, the series has no sale, and it was last searched 12 days ago
- **THEN** SearchPublishedSales is called with that series

#### Scenario: Organizer's series
- **WHEN** a fan tracks an upcoming event of the artist's Series that an Organizer owns, and nothing is pending
- **THEN** that Series is not searched

#### Scenario: Nobody tracks the series
- **WHEN** an artist's only upcoming series is tracked by no fan
- **THEN** no search runs and DiscoverForArtist returns 0

#### Scenario: A sale is still open
- **WHEN** a tracked series has a stored lottery that closes next week
- **THEN** the series is not searched

#### Scenario: Events far ahead
- **WHEN** a tracked series' only events are 10 months away and nothing is pending
- **THEN** the series is searched

### Requirement: Ten days between searches of a series

DiscoverForArtist SHALL search a series of the artist only when TicketSaleSearch.ListBySeries shows it was never searched, or last searched 10 or more days ago. Days are counted as calendar days in Japan time (Asia/Tokyo), so a series searched on a given date is searched again from the run 10 dates later, whatever the time of day of either run.

#### Scenario: Searched recently
- **WHEN** a tracked series with nothing pending was last searched 5 days ago
- **THEN** the series is not searched

#### Scenario: Ten days counted by date
- **WHEN** a tracked series with nothing pending was last searched on 7 October at 21:00:30 Japan time and the run on 17 October starts at 21:00:00
- **THEN** the series is searched

#### Scenario: Nine days counted by date
- **WHEN** a tracked series with nothing pending was last searched on 7 October at 21:00:30 Japan time and the run on 16 October starts at 23:59
- **THEN** the series is not searched

### Requirement: The qualifying series are searched in one call with their events

DiscoverForArtist SHALL call TicketSale.SearchPublishedSales once for the artist with the artist's official site and every series that qualifies, each with its title, the event period of its upcoming events, its upcoming events of the artist, each with its id, date, listed venue name and admin area, and, when the Venues of its upcoming events all have the same time zone, that time zone; a series whose upcoming events' Venues have different time zones SHALL be given without one.

#### Scenario: Series given with its events
- **WHEN** a qualifying series has upcoming events on 7 February in Miyagi and 14 February in Fukuoka
- **THEN** SearchPublishedSales is called with that series and both events, each with its id, date, listed venue name and admin area

#### Scenario: Series in one time zone
- **WHEN** a qualifying series' upcoming events are at Venues in Asia/Taipei
- **THEN** SearchPublishedSales is called with that series and the time zone Asia/Taipei

#### Scenario: Series across time zones
- **WHEN** a qualifying series' upcoming events are at Venues in Asia/Tokyo and Asia/Seoul
- **THEN** SearchPublishedSales is called with that series and no time zone

#### Scenario: Two tracked series
- **WHEN** two series of the artist qualify
- **THEN** SearchPublishedSales is called once with both series

### Requirement: No search runs without a qualifying series and an official site

DiscoverForArtist SHALL return 0 without searching in either of these cases:

- No series qualifies.
- The artist has no official site, or an empty one.

#### Scenario: No official site
- **WHEN** a series qualifies and the artist has no official site
- **THEN** no search runs and DiscoverForArtist returns 0 without an error

### Requirement: DiscoverForArtist fails when it cannot read what it needs

When the artist's concerts, its official site, a series' trackers, sales or ticket sale search cannot be read, DiscoverForArtist SHALL fail with that error.

#### Scenario: Sales cannot be read
- **WHEN** the sales of a series of the artist cannot be read
- **THEN** DiscoverForArtist fails with that error

### Requirement: Only a newly created sale is counted

DiscoverForArtist SHALL return the number of sales that TicketSale.UpsertDiscovered reports as Inserted. A sale reported as Updated or Skipped SHALL NOT be counted. TicketSale.UpsertDiscovered announces each created sale together with it, so DiscoverForArtist requests no announcement.

#### Scenario: New sale
- **WHEN** a discovered sale is created
- **THEN** it counts towards the returned number

#### Scenario: Known sale discovered again
- **WHEN** a discovered sale updates a sale already known
- **THEN** it is not counted

#### Scenario: Sale cannot be stored with its announcement
- **WHEN** TicketSale.UpsertDiscovered fails with Unavailable for one of three sales
- **THEN** that sale is not stored and not counted, and the other two are stored

### Requirement: Artists whose activity has ended are not searched

DiscoverForArtist SHALL return 0 without searching, storing or recording anything when the artist's activity_ended is true.

#### Scenario: Ended artist
- **WHEN** DiscoverForArtist is called for an artist whose activity_ended is true and who has a tracked series with an upcoming event
- **THEN** TicketSale.SearchPublishedSales is not called, nothing is stored or recorded, and DiscoverForArtist returns 0
