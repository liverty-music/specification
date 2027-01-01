## ADDED Requirements

### Requirement: No similar artist is registered after 1,500 new ones in 60 minutes

When 1,500 or more Artists were registered in the last 60 minutes (Artist.CountRegisteredSince), ArtistUseCase.ListSimilar SHALL register none, return the registered ones as usual, and tell an admin. ArtistUseCase.Search has the same limit.

#### Scenario: Many new artists already

- **WHEN** 1,500 Artists were registered in the last 60 minutes and 5 of the 50 similar artists are not registered
- **THEN** ListSimilar returns the offered ones of the other 45, registers nothing, and an admin is told
