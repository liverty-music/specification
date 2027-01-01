## MODIFIED Requirements

### Requirement: Daily discovery over every followed artist

DiscoverForArtist SHALL run once a day at 21:00 Japan time for each artist that at least one fan follows (Follow.ListAll), one artist at a time, up to the limit "A daily discovery searches at most 10 artists" states.

#### Scenario: Daily run
- **WHEN** the daily discovery time is reached
- **THEN** DiscoverForArtist runs once for each followed artist until the limit is reached

## ADDED Requirements

### Requirement: A daily discovery searches at most 10 artists

The daily run of DiscoverForArtist SHALL end once it searched for 10 artists, whether the search worked or failed; an artist with no series that needs a search does not count. It SHALL take the artists with a series that was never tried first and then the others by the oldest try time of a series that needs a search. The number is a default, configurable per environment. When it did not get to every artist, the run SHALL log how many are left and count as successful.

#### Scenario: More artists than fit

- **WHEN** 14 artists have a series that needs a search
- **THEN** 10 are searched today, and the other 4 are due in tomorrow's run

#### Scenario: Artists with nothing to search

- **WHEN** 100 followed artists are in the run and 6 of them have a series that needs a search
- **THEN** all 6 are searched

#### Scenario: Artist whose search always fails

- **WHEN** the searches of 3 artists failed yesterday, and 12 other artists have a series that needs a search and was tried earlier or never
- **THEN** the other artists are searched first today

### Requirement: Every search is recorded as tried before it is made

Before it calls SearchPublishedSales, DiscoverForArtist SHALL record the try for every series it is about to search with TicketSaleSearch.RecordTry. When that fails, it SHALL fail with that error and search nothing.

#### Scenario: Search fails

- **WHEN** SearchPublishedSales fails for a series searched 20 days ago
- **THEN** the series has the new try time and its old search time, so it still needs a search
