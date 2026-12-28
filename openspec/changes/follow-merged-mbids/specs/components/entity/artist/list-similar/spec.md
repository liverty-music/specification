## ADDED Requirements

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
