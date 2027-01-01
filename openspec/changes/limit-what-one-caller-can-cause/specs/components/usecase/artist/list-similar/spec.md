## ADDED Requirements

### Requirement: New similar artists share the limit on new artists

Before it registers new artists, ArtistUseCase.ListSimilar SHALL record an ArtistRegistration with their number as the amount for the whole product (LimitedAction.Record), with the limit of 1,500 in 60 minutes that ArtistUseCase.Search shares. When it does not fit, ListSimilar SHALL register none of them and return the registered ones as usual.

#### Scenario: Limit used up

- **WHEN** 1,500 new artists were registered in the last 60 minutes and 5 of the 50 similar artists are not registered
- **THEN** ListSimilar returns the offered ones of the other 45 and registers nothing
