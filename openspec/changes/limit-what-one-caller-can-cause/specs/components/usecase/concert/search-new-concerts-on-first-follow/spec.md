## ADDED Requirements

### Requirement: Fans' actions start at most 20 searches in 24 hours

Before it runs SearchNewConcerts, SearchNewConcertsOnFirstFollow SHALL record a SearchStartedByFan for the whole product (LimitedAction.Record) with the limit of 20 in 24 hours, which TicketSaleDiscoveryUseCase.DiscoverOnTracking shares. When it does not fit, it SHALL start no search and succeed: the Artist stays never searched, so a daily run takes it before every Artist searched earlier.

#### Scenario: Limit used up

- **WHEN** 20 searches were started by fans' actions in the last 24 hours and a fan follows a never-searched Artist
- **THEN** no search starts now, the follow stays stored, and the next daily run takes the Artist before those searched earlier

#### Scenario: Within the limit

- **WHEN** 5 searches were started by fans' actions in the last 24 hours and a fan follows a never-searched Artist
- **THEN** the search starts at once
