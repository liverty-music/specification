## MODIFIED Requirements

### Requirement: A series is searched only when it needs a search

DiscoverForArtist SHALL search a series of the artist only when all of these hold:

- It has no Organizer. A first-party Series sells only through its Organizer's own TicketSales.
- TicketJourney.ListUserIDsTrackingSeries returns at least one fan for it.
- It has an upcoming event (Concert.ListUpcomingByArtist).
- No sale returned by TicketSale.ListBySeries for it is not yet over.
- TicketSaleSearch.ListBySeries shows it was never searched, or last searched 10 or more days ago. Days are counted as calendar days in Japan time (Asia/Tokyo), so a series searched on a given date is searched again from the run 10 dates later, whatever the time of day of either run.

DiscoverForArtist SHALL call TicketSale.SearchPublishedSales once for the artist with the artist's official site and every series that qualifies, each with its title, the event period of its upcoming events, its upcoming events of the artist, each with its id, date, listed venue name and admin area, and, when the Venues of its upcoming events all have the same time zone, that time zone; a series whose upcoming events' Venues have different time zones SHALL be given without one. It SHALL return 0 without searching in either of these cases:

- No series qualifies.
- The artist has no official site, or an empty one.

When the artist's concerts, its official site, a series' trackers, sales or ticket sale search cannot be read, DiscoverForArtist SHALL fail with that error.

#### Scenario: Tracked series with nothing pending
- **WHEN** a fan tracks a series with an upcoming event, the series has no sale, and it was last searched 12 days ago
- **THEN** SearchPublishedSales is called with that series

#### Scenario: Series given with its events
- **WHEN** a qualifying series has upcoming events on 7 February in Miyagi and 14 February in Fukuoka
- **THEN** SearchPublishedSales is called with that series and both events, each with its id, date, listed venue name and admin area

#### Scenario: Series in one time zone
- **WHEN** a qualifying series' upcoming events are at Venues in Asia/Taipei
- **THEN** SearchPublishedSales is called with that series and the time zone Asia/Taipei

#### Scenario: Series across time zones
- **WHEN** a qualifying series' upcoming events are at Venues in Asia/Tokyo and Asia/Seoul
- **THEN** SearchPublishedSales is called with that series and no time zone

#### Scenario: Organizer's series
- **WHEN** a fan tracks an upcoming event of the artist's Series that an Organizer owns, and nothing is pending
- **THEN** that Series is not searched

#### Scenario: Nobody tracks the series
- **WHEN** an artist's only upcoming series is tracked by no fan
- **THEN** no search runs and DiscoverForArtist returns 0

#### Scenario: A sale is still open
- **WHEN** a tracked series has a stored lottery that closes next week
- **THEN** the series is not searched

#### Scenario: Searched recently
- **WHEN** a tracked series with nothing pending was last searched 5 days ago
- **THEN** the series is not searched

#### Scenario: Ten days counted by date
- **WHEN** a tracked series with nothing pending was last searched on 7 October at 21:00:30 Japan time and the run on 17 October starts at 21:00:00
- **THEN** the series is searched

#### Scenario: Nine days counted by date
- **WHEN** a tracked series with nothing pending was last searched on 7 October at 21:00:30 Japan time and the run on 16 October starts at 23:59
- **THEN** the series is not searched

#### Scenario: Events far ahead
- **WHEN** a tracked series' only events are 10 months away and nothing is pending
- **THEN** the series is searched

#### Scenario: Two tracked series
- **WHEN** two series of the artist qualify
- **THEN** SearchPublishedSales is called once with both series

#### Scenario: No official site
- **WHEN** a series qualifies and the artist has no official site
- **THEN** no search runs and DiscoverForArtist returns 0 without an error

### Requirement: Each search reports its outcome

Every run of DiscoverForArtist that calls SearchPublishedSales SHALL send one "ticket sale search completed" signal for product analytics, under the trace of that run, carrying the artist, what started the run (the daily run or a fan's tracking, as the caller states it), the number of series searched, the number of sales returned, and the number newly stored. A failed search SHALL send the signal with the outcome failed and the kind of error that failed it (such as deadline exceeded, unavailable or permission denied), or unknown when the error states no kind, and SHALL NOT carry the error's message. A failure to send it SHALL NOT change the run.

#### Scenario: One new sale
- **WHEN** the daily run's search returns 2 sales for 3 series and 1 of them is newly stored
- **THEN** one signal is sent with the trigger daily, 3 series, 2 returned and 1 new

#### Scenario: Run started by tracking
- **WHEN** DiscoverOnTracking runs DiscoverForArtist and the search returns no sale for 1 series
- **THEN** one signal is sent with the trigger tracking, 1 series, 0 returned and 0 new

#### Scenario: Search failed for a spent quota
- **WHEN** the search fails because the external service denies it access once its spending quota is spent
- **THEN** one signal is sent with the outcome failed and the error kind permission denied
