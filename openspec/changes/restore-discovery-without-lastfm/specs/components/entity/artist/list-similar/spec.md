## REMOVED Requirements

### Requirement: ListSimilar returns the catalog's similar artists

**Reason**: The listening service is ListenBrainz's similar-artist data, which is keyed by an artist's own MBID; an artist is no longer looked up by its listening_mbid or, lacking one, by its name, so the scenario "Artist without a listening MBID" no longer holds.
**Migration**: "ListSimilar asks the listening service by the artist's mbid".

### Requirement: ListSimilar reports an unknown artist and catalog failures

**Reason**: An artist the service does not know now has no similar artists instead of failing with NotFound, so the scenario "Artist unknown to the catalog" no longer holds.
**Migration**: "ListSimilar reports catalog failures without NotFound".

## ADDED Requirements

### Requirement: ListSimilar asks the listening service by the artist's mbid
ListSimilar SHALL return the artists the listening service lists as similar to the given artist, identified by its mbid (the artist's own catalog identity, also when its listening_mbid differs), in the service's order, each with a name and, when the service knows it, an MBID. When the limit is greater than 0 it SHALL return at most that many artists; when the limit is 0 the service's default number applies (TODO(threshold)). When the service lists none, or does not know the artist's mbid, ListSimilar SHALL return an empty list.

#### Scenario: Limit given
- **WHEN** ListSimilar is called with a limit of 10
- **THEN** it returns at most 10 artists

#### Scenario: No limit
- **WHEN** ListSimilar is called with a limit of 0
- **THEN** it returns the catalog's default number of artists

#### Scenario: No similar artists
- **WHEN** the catalog lists no similar artist
- **THEN** ListSimilar returns an empty list

#### Scenario: Corrected artist
- **WHEN** ListSimilar is called for an artist whose listening_mbid is A and whose mbid was corrected to B
- **THEN** the listening service is asked for the artists similar to B

#### Scenario: Artist chosen among namesakes
- **WHEN** ListSimilar is called for an artist registered from a fan's choice among namesakes, which has an mbid and no listening_mbid
- **THEN** the listening service is asked for the artists similar to its mbid

#### Scenario: Artist the service does not know
- **WHEN** the listening service has no similar-artist data for the artist's mbid
- **THEN** ListSimilar returns an empty list

### Requirement: ListSimilar reports catalog failures without NotFound
ListSimilar SHALL fail with Unavailable when the listening service cannot be reached, is rate-limiting after retries, or answers with anything other than its similar-artist data (for example a page asking a browser to prove it is one). It SHALL NOT fail with NotFound: an artist the service does not know has no similar artists.

#### Scenario: Catalog unreachable
- **WHEN** the catalog cannot be reached
- **THEN** ListSimilar fails with Unavailable

#### Scenario: Answer that is not data
- **WHEN** the listening service answers with an HTML page instead of its similar-artist data
- **THEN** ListSimilar fails with Unavailable
