## MODIFIED Requirements

### Requirement: Daily run over followed artists

Every day at 18:00 JST, SearchNewConcerts SHALL be run for each Artist that at least one User follows (Follow.ListAll), one Artist at a time, up to the limit "A daily run starts at most 40 searches" states. A failure for one Artist SHALL NOT stop the run, but the run SHALL stop after 3 consecutive Artists fail; a success SHALL reset that count.

#### Scenario: Isolated failure
- **WHEN** the search fails for one Artist and succeeds for the next
- **THEN** the run continues through the remaining Artists

#### Scenario: Three failures in a row
- **WHEN** the search fails for 3 consecutive Artists
- **THEN** the run stops without searching the remaining Artists

## ADDED Requirements

### Requirement: A daily run starts at most 40 searches

The daily run SHALL take the Artists never searched first and then the others by the search time of their ConcertSearch, oldest first. It SHALL end once it has started 40 searches; an Artist it skips, because the ConcertSearch is fresh for example, does not count. The number is a default, configurable per environment.

#### Scenario: More Artists due than fit

- **WHEN** 60 Artists searched before are due today and no other Artist becomes due tomorrow
- **THEN** the 40 searched longest ago are searched today and the other 20 tomorrow

#### Scenario: Newly followed Artist

- **WHEN** 50 Artists are due and one of them was never searched
- **THEN** that Artist is searched first

#### Scenario: Fewer Artists due

- **WHEN** 15 Artists are due for a search
- **THEN** all 15 are searched

### Requirement: A daily run that leaves Artists for later says so

When a daily run reaches the limit with followed Artists it did not get to, it SHALL log how many, so an admin sees when the number of followed Artists outgrows the limit. The run SHALL count as successful.

#### Scenario: Artists left

- **WHEN** a run ends after 40 searches and did not get to 20 Artists
- **THEN** its log says that 20 are left and the run is recorded as successful
