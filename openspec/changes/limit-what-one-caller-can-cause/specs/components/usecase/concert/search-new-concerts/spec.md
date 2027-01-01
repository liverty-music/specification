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

### Requirement: A follow starts no search once 70 Artists were searched in 24 hours

When a fan's follow runs SearchNewConcerts and 70 or more Artists were searched in the last 24 hours, whatever started those searches (ConcertSearch.CountSince), SearchNewConcerts SHALL start no search and leave the Artist without a ConcertSearch. The daily run SHALL go on whatever this count is. The number is a default, configurable per environment.

#### Scenario: New fan

- **WHEN** 21 Artists were searched in the last 24 hours and a fan follows 25 never-searched Artists
- **THEN** 25 searches start at once

#### Scenario: Many searches already

- **WHEN** 70 Artists were searched in the last 24 hours and a fan follows a never-searched Artist
- **THEN** no search starts and the Artist has no ConcertSearch

#### Scenario: Daily run after many follows

- **WHEN** 70 Artists were searched in the last 24 hours and 15 others are due in the daily run
- **THEN** the daily run searches all 15

### Requirement: A daily run starts at most 40 searches, the longest overdue first

The daily run SHALL take the followed Artists by the time since when a search is due, the earliest first: for an Artist searched before, the time its ConcertSearch is due since; for one never searched, the create time of its oldest present Follow (Follow.ListAll). It SHALL end once it has started 40 searches; an Artist that is skipped does not count. The number is a default, configurable per environment.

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

SearchNewConcerts SHALL tell its caller whether it started a background search. When it starts none because nothing is due, the Artist is not to be searched, or a follow finds 70 Artists searched already, it SHALL succeed and say so; that is no failure.

#### Scenario: Fresh ConcertSearch

- **WHEN** SearchNewConcerts runs for an Artist whose ConcertSearch is fresh
- **THEN** it succeeds and says that no search started, and the daily run does not count the Artist

#### Scenario: Follow after many searches

- **WHEN** a follow runs SearchNewConcerts and 70 Artists were searched in the last 24 hours
- **THEN** it succeeds and says that no search started

#### Scenario: Search started

- **WHEN** the background search was started
- **THEN** it says so, and the daily run counts it

### Requirement: A daily run that leaves Artists for later says so

When a daily run reaches the limit with Artists that are due, it SHALL log how many are left and for how many days the first of them has been due, so an admin sees by how much the searches of an Artist are further apart than intended. The run SHALL count as successful.

#### Scenario: Artists left

- **WHEN** a run ends after 40 searches and 20 Artists are still due, the first of them for 3 days
- **THEN** its log says that 20 are left and that the first has been due for 3 days, and the run is recorded as successful
