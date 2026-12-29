## ADDED Requirements

### Requirement: A followed artist stays one artist when its MBID is merged
When the music catalog merges the MBID of a Verified Artist into another MBID that no other registered Artist has, the next daily run of ArtistUseCase.Refresh SHALL give the Artist the other MBID, so that ArtistUseCase.Search and ArtistUseCase.ListSimilar find the Artist its fans follow and register no second one.

#### Scenario: Followed artist merged in the catalog
- **WHEN** a fan follows an artist with MBID A, a new dump of the catalog merges A into B, and the daily refresh has run
- **THEN** a search for the artist's name returns the artist the fan follows, with the same id, and no other artist is registered for B

#### Scenario: Merged artist among similar artists
- **WHEN** a registered artist's MBID A was merged into B, the daily refresh has run, and a similar-artist list names B
- **THEN** ArtistUseCase.ListSimilar returns the registered artist and registers none for B
