# components/entity/artist/describe-namesakes Specification

## Purpose
Artist.DescribeNamesakes asks the knowledge base, an encyclopedia whose entries link to the music catalog's MBIDs, which of a name's namesakes it has an entry for. An entry marks a namesake as well known, and the entry's Japanese name and short description tell a fan which namesake is which.

## Requirements

### Requirement: DescribeNamesakes describes the MBIDs the knowledge base has an entry for
DescribeNamesakes SHALL take MBIDs and return, for each MBID that an entry of the knowledge base is linked to, that MBID with the entry's name in Japanese as local_name and its short description in Japanese as description, each absent when the entry has none in Japanese. An MBID no entry is linked to SHALL be left out. It SHALL describe every given MBID the knowledge base has an entry for, however many are given, and return an empty list without asking when none is given.

#### Scenario: Two known namesakes and an unknown one
- **WHEN** DescribeNamesakes is called with the MBIDs of LiSA, of BLACKPINK's Lisa and of an Italian singer the knowledge base has no entry for
- **THEN** it returns the first two, LiSA with local_name "LiSA" and description "日本の歌手", and leaves out the third

#### Scenario: Entry without Japanese text
- **WHEN** the knowledge base has an entry for an MBID but no name and no description in Japanese
- **THEN** that MBID is returned without local_name and without description

#### Scenario: No MBID given
- **WHEN** DescribeNamesakes is called with no MBID
- **THEN** it returns an empty list and asks nothing

### Requirement: DescribeNamesakes reports knowledge-base failures
DescribeNamesakes SHALL fail with Unavailable when the knowledge base cannot be reached or answers with a server error, and with DeadlineExceeded when it does not answer in time.

#### Scenario: Knowledge base unreachable
- **WHEN** the knowledge base cannot be reached
- **THEN** DescribeNamesakes fails with Unavailable
