## MODIFIED Requirements

### Requirement: Daily run over followed artists

Every day at 18:00 JST, SearchNewConcerts SHALL be run for each Artist that at least one User follows (Follow.ListAll), one Artist at a time, in the order and up to the limit "A daily run starts at most 40 searches, the longest overdue first" states. A failure for one Artist SHALL NOT stop the run, but the run SHALL stop after 3 consecutive Artists fail; a success SHALL reset that count.

#### Scenario: Isolated failure
- **WHEN** the search fails for one Artist and succeeds for the next
- **THEN** the run continues through the remaining Artists

#### Scenario: Three failures in a row
- **WHEN** the search fails for 3 consecutive Artists
- **THEN** the run stops without searching the remaining Artists

### Requirement: SearchNewConcerts returns without waiting for the background search

After recording the ConcertSearch as pending, SearchNewConcerts SHALL start the rest of the search (Concert.Search, the filtering, the hand-on, the status update and the completed signal) as a background search for the Artist and the search time of its ConcertSearch, and SHALL return without concerts and without waiting for it. When it cannot be started, SearchNewConcerts SHALL fail.

#### Scenario: Daily run starts searches and ends
- **WHEN** the daily run reaches 30 followed Artists that are due for a search
- **THEN** each of them has a pending ConcertSearch and a queued background search, and the run ends without waiting for any of them

#### Scenario: Same search started twice
- **WHEN** the background search of one Artist and search time is started twice
- **THEN** it runs once

#### Scenario: Cannot be started
- **WHEN** the ConcertSearch is recorded as pending and the background search cannot be started
- **THEN** SearchNewConcerts fails

## ADDED Requirements

### Requirement: Fans' actions start at most 600 searches in 30 days

When a fan's follow runs SearchNewConcerts, it SHALL record a SearchStartedByFan for the whole product (LimitedAction.Record) with the limit of 600 in 30 days, which TicketSaleDiscoveryUseCase.DiscoverForArtist shares. It SHALL do so only once nothing speaks against the search, just before it records the ConcertSearch. When it does not fit, SearchNewConcerts SHALL start no search and leave the Artist without a ConcertSearch.

#### Scenario: Many new fans on one day

- **WHEN** 5 searches were started by fans' actions in the last 30 days and fans follow 200 never-searched Artists within one day
- **THEN** 200 SearchStartedByFan are recorded and each search starts at once

#### Scenario: Artist that is not searched

- **WHEN** 30 fans follow an Artist an active Organizer represents, which has no ConcertSearch
- **THEN** no search starts and no SearchStartedByFan is recorded

#### Scenario: Daily run

- **WHEN** the daily run searches 15 Artists
- **THEN** no SearchStartedByFan is recorded

### Requirement: A daily run starts at most 40 searches, the longest overdue first

The daily run SHALL take the followed Artists by the time since when a search is due, the earliest first: for an Artist searched before, the time from which its ConcertSearch no longer makes SearchNewConcerts skip it; for one never searched, the time its first present follower followed it. It SHALL end once it has started 40 searches; an Artist that is skipped does not count. The number is a default, configurable per environment.

#### Scenario: More Artists due than fit

- **WHEN** 60 Artists are due today and no other Artist becomes due tomorrow
- **THEN** the 40 that became due first are searched today and the other 20 tomorrow

#### Scenario: Many Artists followed for the first time

- **WHEN** an Artist has been due for 2 days and fans follow 50 never-searched Artists today without a search starting
- **THEN** today's run searches the Artist due for 2 days before any of the 50

#### Scenario: Quiet Artist and active Artist

- **WHEN** the freshness window is 96 hours, and a quiet Artist and an Artist found 20 days ago were both searched 8 days ago
- **THEN** the Artist found 20 days ago, due for 4 days, is searched before the quiet one, due for 1 day

#### Scenario: Fewer Artists due

- **WHEN** 15 Artists are due for a search
- **THEN** all 15 are searched

### Requirement: SearchNewConcerts tells whether it started a search

SearchNewConcerts SHALL tell its caller whether it started a background search. When it starts none because nothing is due, the Artist is not to be searched, or the limit on fans' searches is used up, it SHALL succeed and say so; that is no failure.

#### Scenario: Fresh ConcertSearch

- **WHEN** SearchNewConcerts runs for an Artist whose ConcertSearch is fresh
- **THEN** it succeeds and says that no search started, and the daily run does not count the Artist

#### Scenario: Limit of fans' searches used up

- **WHEN** a follow runs SearchNewConcerts and the SearchStartedByFan does not fit
- **THEN** it succeeds and says that no search started

#### Scenario: Search started

- **WHEN** the background search was started
- **THEN** it says so, and the daily run counts it

### Requirement: A daily run that leaves Artists for later says so

When a daily run reaches the limit with Artists that are due, it SHALL log how many are left and for how many days the first of them has been due, so an admin sees by how much the searches of an Artist are further apart than intended. The run SHALL count as successful.

#### Scenario: Artists left

- **WHEN** a run ends after 40 searches and 20 Artists are still due, the first of them for 3 days
- **THEN** its log says that 20 are left and that the first has been due for 3 days, and the run is recorded as successful
