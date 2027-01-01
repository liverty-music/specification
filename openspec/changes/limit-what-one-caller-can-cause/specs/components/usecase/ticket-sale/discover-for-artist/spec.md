## MODIFIED Requirements

### Requirement: Daily discovery over every followed artist

DiscoverForArtist SHALL run once a day at 21:00 Japan time for each artist that at least one fan follows (Follow.ListAll), one artist at a time, in the order and up to the limit "A daily discovery searches at most 10 artists" states.

#### Scenario: Daily run
- **WHEN** the daily discovery time is reached
- **THEN** DiscoverForArtist runs once for each followed artist until the limit is reached

## ADDED Requirements

### Requirement: A daily discovery searches at most 10 artists

The daily run of DiscoverForArtist SHALL take the artists in an order drawn at random each day, so that no artist, such as one whose search always fails, is first every day. It SHALL end once it searched for 10 artists, whether the search worked or failed; an artist with no series that needs a search does not count. The number is a default, configurable per environment. When it did not get to every artist, the run SHALL log how many are left and count as successful.

#### Scenario: More artists than fit

- **WHEN** 14 artists have a series that needs a search
- **THEN** 10 are searched today, and the other 4 still need a search tomorrow

#### Scenario: Artists with nothing to search

- **WHEN** 100 followed artists are in the run and 6 of them have a series that needs a search
- **THEN** all 6 are searched

#### Scenario: Order of two days

- **WHEN** the same 14 artists have a series that needs a search on two days
- **THEN** the order of the second day is drawn again and does not depend on the first

### Requirement: A discovery a fan started is counted once per artist

With the trigger tracking, DiscoverForArtist SHALL record one SearchStartedByFan for the whole product (LimitedAction.Record) with the limit of 600 in 30 days, which SearchNewConcerts shares, once it knows that the artist has a series to search and before it calls SearchPublishedSales. Only that call is tried again after a failure, so its further tries SHALL NOT count again. When it does not fit, DiscoverForArtist SHALL search nothing and succeed. The daily run SHALL record none.

#### Scenario: Search tried three times

- **WHEN** a discovery a fan started fails with Unavailable twice and then succeeds
- **THEN** one SearchStartedByFan is recorded

#### Scenario: Nothing to search

- **WHEN** a fan starts tracking an event of a series searched 3 days ago
- **THEN** no SearchStartedByFan is recorded

#### Scenario: Two performers with one series

- **WHEN** a fan starts tracking a concert of A and B whose only series was never searched
- **THEN** the series is searched with A, and one SearchStartedByFan is recorded
