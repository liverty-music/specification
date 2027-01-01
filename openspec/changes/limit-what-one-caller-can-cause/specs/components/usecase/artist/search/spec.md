## ADDED Requirements

### Requirement: No artist is registered after 1,500 new ones in 60 minutes

When 1,500 or more Artists were registered in the last 60 minutes (Artist.CountRegisteredSince), ArtistUseCase.Search SHALL register no new match, return the registered matches as usual, not reuse this result for a later call, and tell an admin, because fans then cannot find artists that are new to the product. ArtistUseCase.ListSimilar has the same limit.

#### Scenario: Many new artists already

- **WHEN** 1,500 Artists were registered in the last 60 minutes and the catalog matches a registered Verified artist and an unregistered one
- **THEN** Search returns the registered one, registers nothing, and an admin is told

#### Scenario: Room again

- **WHEN** the same query is made 60 minutes later
- **THEN** the catalog is consulted and the unregistered match is registered
