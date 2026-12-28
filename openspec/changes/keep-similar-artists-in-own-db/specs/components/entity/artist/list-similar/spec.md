## REMOVED Requirements

### Requirement: ListSimilar asks the listening service by the artist's mbid
**Reason**: The lists are Liverty Music's own; no external service is asked while a fan waits.
**Migration**: Replaced by "ListSimilar returns the stored similar artists by the artist's mbid".

### Requirement: ListSimilar reports catalog failures without NotFound
**Reason**: There is no external answer left to fail.
**Migration**: Replaced by "ListSimilar reports failures".

## ADDED Requirements

### Requirement: ListSimilar returns the stored similar artists by the artist's mbid
ListSimilar SHALL return the artists the last Artist.ReplaceSimilar stored as similar to the given artist, found by its mbid (never its listening_mbid) or, when no list is stored under it, by the MBID the music catalog merged it into, in the stored order, each with the name and MBID the music catalog gives it. A limit greater than 0 returns at most that many; a limit of 0 returns all of them. An artist without a list has an empty result.

#### Scenario: Limit given
- **WHEN** an artist has 80 stored similar artists and ListSimilar is called with a limit of 10
- **THEN** it returns the first 10

#### Scenario: No limit
- **WHEN** ListSimilar is called with a limit of 0
- **THEN** it returns every stored similar artist the catalog knows and does not mark as ended

#### Scenario: Corrected artist
- **WHEN** ListSimilar is called for an artist whose listening_mbid is A and whose mbid was corrected to B
- **THEN** it returns the artists similar to B

#### Scenario: Given artist merged in the catalog
- **WHEN** ListSimilar is called for an artist whose mbid is A, the catalog has merged A into B, and a list is stored under B only
- **THEN** it returns the artists similar to B

#### Scenario: Merged artist with a list of its own
- **WHEN** ListSimilar is called for an artist whose mbid is A, the catalog has merged A into B, and lists are stored under both A and B
- **THEN** it returns the artists similar to A

#### Scenario: Artist without a list
- **WHEN** the last listening dump had fewer than 5 listeners of the artist
- **THEN** ListSimilar returns an empty list

### Requirement: ListSimilar returns only artists the catalog knows as active
ListSimilar SHALL leave out, before it applies the limit, a stored similar artist that the music catalog does not know or marks as ended, and the given artist itself. A merged MBID SHALL stand for the artist it was merged into, and an artist SHALL be listed once, at its first position.

#### Scenario: Ended artist within the limit
- **WHEN** the third of 80 stored similar artists has ended and ListSimilar is called with a limit of 10
- **THEN** it returns the first, the second and the fourth to the eleventh

#### Scenario: Given artist in its own list
- **WHEN** ListSimilar is called for an artist whose mbid is A, its stored list holds B, and the catalog has merged B into A
- **THEN** ListSimilar leaves B out

#### Scenario: Artist gone from the catalog
- **WHEN** the catalog holds no artist with a stored MBID and has not merged it
- **THEN** ListSimilar leaves it out

#### Scenario: Merged MBID
- **WHEN** a stored similar artist has MBID A, which the catalog merged into B, and B is also in the list
- **THEN** ListSimilar returns B once, at the first of the two positions

### Requirement: ListSimilar reports failures
ListSimilar SHALL fail with Unavailable when the store cannot be reached, when no listening dump was ever applied, or when the copy of the music catalog was never filled. It SHALL NOT fail with NotFound.

#### Scenario: Store unreachable
- **WHEN** the store cannot be reached
- **THEN** ListSimilar fails with Unavailable

#### Scenario: No dump ever applied
- **WHEN** no listening dump was ever applied
- **THEN** ListSimilar fails with Unavailable
