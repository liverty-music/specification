## REMOVED Requirements

### Requirement: ListSimilar returns the catalog's similar artists as registered artists
**Reason**: The lists come from Liverty Music's own store, and every result has an MBID.
**Migration**: Replaced by "ListSimilar returns the stored similar artists as registered artists".

### Requirement: ListSimilar reuses a recent result
**Reason**: It saved waiting for the listening service. The store answers directly, so an artist verified a moment ago is offered on the next call instead of up to 6 hours later.
**Migration**: None.

### Requirement: ListSimilar leaves out artists not offered to fans
**Reason**: Half of it described the reused result.
**Migration**: Replaced by "ListSimilar offers only verified, active artists".

### Requirement: ListSimilar matches results without an MBID by name
**Reason**: Every stored similar artist has an MBID.
**Migration**: None.

## MODIFIED Requirements

### Requirement: ListSimilar reports failures
ArtistUseCase.ListSimilar SHALL return the errors of Artist.Get, Artist.ListSimilar, Artist.ListByMBIDs and Artist.Create unchanged.

#### Scenario: Unknown seed artist
- **WHEN** no artist has the given id
- **THEN** ListSimilar fails with NotFound

#### Scenario: Seed without similar artists
- **WHEN** no similar artists are stored for the seed's mbid
- **THEN** ListSimilar returns an empty list

#### Scenario: Similar artists unavailable
- **WHEN** Artist.ListSimilar fails with Unavailable
- **THEN** ListSimilar fails with Unavailable

## ADDED Requirements

### Requirement: ListSimilar returns the stored similar artists as registered artists
ArtistUseCase.ListSimilar SHALL take an artist id and a limit from 0 to 50, get the seed artist with Artist.Get, read up to 50 similar artists with Artist.ListSimilar whatever the requested limit, find the registered ones with Artist.ListByMBIDs (under their mbid or listening_mbid), and register the rest with Artist.Create, with the result's MBID as both listening_mbid and mbid and mbid_status Unverified. It SHALL keep the order of Artist.ListSimilar and list an artist once.

#### Scenario: Known and new similar artists
- **WHEN** the similar artists are a registered Verified artist and an unregistered one
- **THEN** ListSimilar registers only the unregistered one, Unverified, and returns only the registered Verified one

#### Scenario: Result under a replaced MBID
- **WHEN** a similar artist has MBID A and a registered Verified artist has listening_mbid A and mbid B
- **THEN** ListSimilar returns that artist and registers nothing

#### Scenario: No similar artists
- **WHEN** Artist.ListSimilar returns an empty list
- **THEN** ListSimilar returns an empty list and registers nothing

### Requirement: ListSimilar offers only verified, active artists
ArtistUseCase.ListSimilar SHALL leave out every similar artist that is not offered to fans (mbid_status other than Verified, or activity_ended true), then cut the result to the requested limit; a limit of 0 returns all that remain. The seed's own mbid_status and activity_ended SHALL NOT matter.

#### Scenario: Limit given
- **WHEN** ListSimilar is called with a limit of 10 and the third of 50 similar artists, all registered and Verified, has activity_ended true
- **THEN** 10 artists are returned: the first, the second, and the fourth to the eleventh

#### Scenario: Limit of zero
- **WHEN** ListSimilar is called with a limit of 0 and 42 of the similar artists are offered to fans
- **THEN** all 42 are returned

#### Scenario: Similar artist verified since the last call
- **WHEN** an artist that a call registered a minute ago is Verified now, and ListSimilar is called again for the same seed
- **THEN** the artist is returned

#### Scenario: Seed artist whose activity has ended
- **WHEN** ListSimilar is called for an artist whose own activity_ended is true
- **THEN** it returns that artist's similar artists as for any other artist
