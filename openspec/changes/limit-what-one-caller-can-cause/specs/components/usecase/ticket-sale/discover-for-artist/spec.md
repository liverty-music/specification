## MODIFIED Requirements

### Requirement: Daily discovery over every followed artist

DiscoverForArtist SHALL run once a day at 21:00 Japan time for each artist that at least one fan follows (Follow.ListAll), one artist at a time, up to the limit "A daily discovery searches at most 10 artists" states.

#### Scenario: Daily run
- **WHEN** the daily discovery time is reached
- **THEN** DiscoverForArtist runs once for each followed artist until the limit is reached

### Requirement: A successful search is recorded

When SearchPublishedSales succeeds, DiscoverForArtist SHALL call TicketSaleSearch.Record for every series it searched, with the time of the search, whether or not any sale was found. When the search fails, no search time SHALL be recorded, only the try ("Every search is recorded as tried before it is made"), so those series still need a search on the next daily run. When recording fails, DiscoverForArtist SHALL fail with that error after storing the discovered sales.

#### Scenario: Search finds nothing
- **WHEN** SearchPublishedSales returns no sales for a searched series
- **THEN** the series' search is recorded and it is not searched again for 10 days

#### Scenario: Search fails with a spend cap
- **WHEN** SearchPublishedSales fails because the spend cap is reached
- **THEN** no search time is recorded and the series still needs a search on the next daily run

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

### Requirement: A discovery a fan started is counted once per artist

With the trigger tracking, DiscoverForArtist SHALL record one SearchStartedByFan for the whole product (LimitedAction.Record) with the limit of 20 in 24 hours, which SearchNewConcerts shares, once it knows that the artist has a series to search and before it calls SearchPublishedSales. Only that call is tried again after a failure, so its further tries SHALL NOT count again. When it does not fit, DiscoverForArtist SHALL search nothing, record no try and succeed. The daily run SHALL record none.

#### Scenario: Search tried three times

- **WHEN** a discovery a fan started fails with Unavailable twice and then succeeds
- **THEN** one SearchStartedByFan is recorded

#### Scenario: Nothing to search

- **WHEN** a fan starts tracking an event of a series searched 3 days ago
- **THEN** no SearchStartedByFan is recorded

#### Scenario: Two performers with one series

- **WHEN** a fan starts tracking a concert of A and B whose only series was never searched
- **THEN** the series is searched with A, and one SearchStartedByFan is recorded
