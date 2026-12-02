## MODIFIED Requirements

### Requirement: ListSimilar returns the catalog's similar artists as registered artists
ArtistUseCase.ListSimilar SHALL take an artist id and a limit from 0 to 50, get the seed artist with Artist.Get, look up similar artists with Artist.ListSimilar (which identifies the seed by its mbid) and a limit of 50 regardless of the requested limit, reduce them with Artist.FilterArtistsByMBID, find the ones already registered with Artist.ListByMBIDs (under their mbid or listening_mbid), register the rest with Artist.Create with the result's MBID as both its listening MBID and its MBID and mbid_status Unverified, and return the first `limit` registered artists in the catalog's order among those offered to fans, listing an artist once when several results resolve to it. A limit of 0 returns every remaining result of the 50-artist lookup that is offered to fans.

#### Scenario: Known and new similar artists
- **WHEN** the catalog lists a registered Verified artist and an unregistered artist as similar
- **THEN** ListSimilar registers only the unregistered one, Unverified, and returns only the registered Verified one

#### Scenario: Result without MBID
- **WHEN** the catalog lists a similar artist without an MBID
- **THEN** that result is neither registered nor returned

#### Scenario: Limit given
- **WHEN** ListSimilar is called with a limit of 10
- **THEN** Artist.ListSimilar is asked for 50 artists
- **AND** at most 10 artists are returned, the first 10 in the catalog's order

#### Scenario: Limit of zero
- **WHEN** ListSimilar is called with a limit of 0 and the catalog lists 42 similar artists that are registered and offered to fans
- **THEN** all 42 artists are returned

#### Scenario: No similar artists
- **WHEN** the catalog lists no similar artist
- **THEN** ListSimilar returns an empty list

#### Scenario: Result under a replaced MBID
- **WHEN** the catalog lists MBID A as similar and a registered Verified artist has listening_mbid A and mbid B
- **THEN** ListSimilar returns that artist and registers nothing

#### Scenario: Seed whose MBID was corrected
- **WHEN** ListSimilar is called for an artist with listening_mbid A and mbid B
- **THEN** the similar artists are looked up for B

#### Scenario: Seed chosen among namesakes
- **WHEN** ListSimilar is called for an artist registered from a fan's choice, which has no listening_mbid
- **THEN** Artist.ListSimilar asks the listening service by the artist's mbid, and the similar artists are returned as for any seed

### Requirement: ListSimilar reports failures
ArtistUseCase.ListSimilar SHALL return the errors of Artist.Get, Artist.ListSimilar, Artist.ListByMBIDs and Artist.Create unchanged.

#### Scenario: Unknown seed artist
- **WHEN** no artist has the given id
- **THEN** ListSimilar fails with NotFound

#### Scenario: Seed unknown to the catalog
- **WHEN** the listening service has no similar-artist data for the seed's mbid
- **THEN** ListSimilar returns an empty list

#### Scenario: Catalog unavailable
- **WHEN** Artist.ListSimilar fails with Unavailable
- **THEN** ListSimilar fails with Unavailable
