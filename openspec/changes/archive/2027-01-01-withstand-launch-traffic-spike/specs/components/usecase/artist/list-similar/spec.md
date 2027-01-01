# Spec Delta

## MODIFIED Requirements

### Requirement: ListSimilar returns the stored similar artists as registered artists

ArtistUseCase.ListSimilar SHALL take an artist id and a limit from 0 to 50, get the seed artist with Artist.Get, read up to 50 similar artists with Artist.ListSimilar whatever the requested limit, and register those returned without an id as "ListSimilar registers only the similar artists returned unregistered" states. It SHALL keep the order of Artist.ListSimilar and list an artist once.

#### Scenario: Known and new similar artists

- **WHEN** the similar artists are a registered Verified artist and an unregistered one
- **THEN** ListSimilar registers only the unregistered one, Unverified, and returns only the registered Verified one

#### Scenario: Result under a replaced MBID

- **WHEN** a similar artist has MBID A and a registered Verified artist has listening_mbid A and mbid B
- **THEN** ListSimilar returns that artist and registers nothing

#### Scenario: No similar artists

- **WHEN** Artist.ListSimilar returns an empty list
- **THEN** ListSimilar returns an empty list and registers nothing

## ADDED Requirements

### Requirement: ListSimilar registers only the similar artists returned unregistered

For the similar artists Artist.ListSimilar returns without an id, and only for those, ArtistUseCase.ListSimilar SHALL find the registered ones with Artist.ListByMBIDs and register the rest with Artist.Create, with the result's MBID as both listening_mbid and mbid and mbid_status Unverified.

#### Scenario: Every similar artist registered

- **WHEN** Artist.ListSimilar returns registered artists only
- **THEN** ListSimilar calls neither Artist.ListByMBIDs nor Artist.Create
