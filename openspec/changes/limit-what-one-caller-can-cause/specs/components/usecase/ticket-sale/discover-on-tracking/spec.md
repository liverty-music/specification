## ADDED Requirements

### Requirement: Discovery started by tracking shares the limit of fans' actions

Before a search that DiscoverOnTracking would make, it SHALL record a SearchStartedByFan for the whole product (LimitedAction.Record) with the limit of 20 in 24 hours, which ConcertUseCase.SearchNewConcertsOnFirstFollow shares. When it does not fit, DiscoverOnTracking SHALL search nothing for that artist and succeed; the series stays due for the daily run. A run that finds no series to search SHALL record nothing.

#### Scenario: Limit used up

- **WHEN** 20 searches were started by fans' actions in the last 24 hours and a fan starts tracking an event of a never-searched series
- **THEN** no search is made now, the journey stays Tracking, and the series is due in the daily run

#### Scenario: Nothing to search

- **WHEN** a fan starts tracking an event of a series searched 3 days ago
- **THEN** no SearchStartedByFan is recorded
