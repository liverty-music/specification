## REMOVED Requirements

### Requirement: ListTop reports failures

**Reason**: There is no catalog to reject a country or to be unavailable, so the scenarios "Unknown country" and "Catalog unavailable" no longer hold.
**Migration**: "ListTop passes on store failures".


### Requirement: ListTop returns the chart as registered artists

**Reason**: The top artists are read from Liverty Music's own store (Artist.ListTop), every one of them already registered, so there is no chart to register and no MBID to match.
**Migration**: "ListTop returns the artists with upcoming concerts that are offered to fans".

### Requirement: ListTop reuses a recent result

**Reason**: The result is one store read with no external call, and a 6-hour reuse would hide an artist whose first concert was just found.
**Migration**: None; every call reads the store.

### Requirement: ListTop leaves out artists not offered to fans

**Reason**: Merged into "ListTop returns the artists with upcoming concerts that are offered to fans", which now holds the rule for every call.
**Migration**: "ListTop returns the artists with upcoming concerts that are offered to fans".

## ADDED Requirements

### Requirement: ListTop returns the artists with upcoming concerts that are offered to fans

ArtistUseCase.ListTop SHALL take a country, a tag of at most 50 characters and a limit from 0 to 100, ignore the tag, and return the artists Artist.ListTop lists for the country and the limit, in that order, leaving out every artist not offered to fans at the time of the call (mbid_status other than Verified, or activity_ended true). It SHALL register no artist and call no external service. A limit of 0 means 50. Because the limit applies to Artist.ListTop, ListTop may return fewer artists than the limit.

#### Scenario: Fan in Japan

- **WHEN** ListTop is called with the country "Japan" and a limit of 50
- **THEN** it returns the artists Artist.ListTop lists for Japan that are offered to fans, in that order

#### Scenario: Tag given

- **WHEN** ListTop is called with the country "Japan" and the tag "rock"
- **THEN** it returns the same artists as with no tag

#### Scenario: Ended artist with concerts

- **WHEN** Artist.ListTop lists three Verified artists and the second has activity_ended true
- **THEN** ListTop returns the first and the third, in that order

#### Scenario: Unverified artist with concerts

- **WHEN** Artist.ListTop lists an artist whose mbid_status is Unverified
- **THEN** ListTop does not return it

#### Scenario: New concert found

- **WHEN** a Verified artist's first upcoming concert in Japan is found, and ListTop for Japan is called a minute later
- **THEN** that artist is among the artists returned

### Requirement: ListTop passes on store failures

ArtistUseCase.ListTop SHALL return the errors of Artist.ListTop unchanged.

#### Scenario: Store unreachable

- **WHEN** Artist.ListTop fails with Unavailable
- **THEN** ListTop fails with Unavailable
