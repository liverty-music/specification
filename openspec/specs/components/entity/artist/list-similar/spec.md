# Artist.ListSimilar

## Purpose

Returns the artists similar to a given artist from the stored lists: those the last Artist.ReplaceSimilar stored, worked out from the listening service's published statistics.

## Requirements

### Requirement: ListSimilar returns the stored similar artists by the artist's mbid
ListSimilar SHALL return the artists the last Artist.ReplaceSimilar stored as similar to the given artist, in the stored order, with the music catalog's names and MBIDs. It SHALL use the list under the artist's mbid, else under the MBID the catalog merged it into, else under one merged into it (“ListSimilar finds a list stored before a merge”); a listening_mbid alone selects no list. A limit above 0 returns at most that many, 0 all. With none of these lists, the result is empty.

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

### Requirement: ListSimilar finds a list stored before a merge
When no list is stored under the given artist's mbid or under the MBID the music catalog merged it into, ListSimilar SHALL use a list stored under an MBID the catalog merged into the given artist's: the longest one, and among equally long ones the one stored under the smallest MBID.

#### Scenario: List stored under the merged MBID
- **WHEN** ListSimilar is called for an artist whose mbid is B, the catalog has merged A into B, and a list is stored under A only
- **THEN** it returns the artists similar to A

#### Scenario: Both have a list
- **WHEN** ListSimilar is called for an artist whose mbid is B, the catalog has merged A into B, and lists are stored under both A and B
- **THEN** it returns the artists similar to B

#### Scenario: Several merged MBIDs with a list
- **WHEN** ListSimilar is called for an artist whose mbid is C, the catalog has merged A and B into C, and only A, with 20 similar artists, and B, with 60, have a list
- **THEN** it returns the artists similar to B

#### Scenario: Equally long lists under merged MBIDs
- **WHEN** ListSimilar is called for an artist whose mbid is C, the catalog has merged A and B into C, only A and B have a list, both lists hold as many similar artists, and A is the smaller MBID
- **THEN** it returns the artists similar to A
