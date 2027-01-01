## ADDED Requirements

### Requirement: At most 1,500 new artists are registered in 60 minutes

Before it registers new matches, ArtistUseCase.Search SHALL record an ArtistRegistration with their number as the amount for the whole product (LimitedAction.Record), with the limit of 1,500 in 60 minutes that ArtistUseCase.ListSimilar shares. When it does not fit, Search SHALL register none of them, return the registered matches as usual, and not reuse this result for a later call.

#### Scenario: Limit used up

- **WHEN** 1,500 new artists were registered in the last 60 minutes and the catalog matches a registered Verified artist and an unregistered one
- **THEN** Search returns the registered one and registers nothing

#### Scenario: Room again

- **WHEN** the same query is made 60 minutes later
- **THEN** the catalog is consulted and the unregistered match is registered

### Requirement: An admin is told when the limit on new artists is used up

When an ArtistRegistration does not fit, an admin SHALL be told, at most once in 60 minutes, because fans cannot find artists that are new to the product until there is room.

#### Scenario: Many searches over the limit

- **WHEN** 200 searches in 10 minutes find the limit used up
- **THEN** an admin is told once
