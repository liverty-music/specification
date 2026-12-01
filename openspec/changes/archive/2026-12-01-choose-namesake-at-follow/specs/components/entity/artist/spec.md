## RENAMED Requirements

- FROM: `### Requirement: Only a verified artist whose activity has not ended is offered`
- TO: `### Requirement: An artist is offered when verified and active, and by name search when its namesakes are recorded`

## MODIFIED Requirements

### Requirement: One MBID names one artist
An MBID SHALL be the mbid or the listening_mbid of at most one Artist; one Artist may hold the same MBID as both. An Artist whose mbid was corrected keeps its listening_mbid, so the listening service's results still find the same Artist, with the same id. An Artist registered from a fan's choice among namesakes has no listening_mbid.

#### Scenario: Corrected artist keeps its identity
- **WHEN** an artist with listening_mbid A has its mbid corrected from A to B
- **THEN** looking it up by A or by B finds the same artist, with the same id and followers

#### Scenario: One owner per MBID
- **WHEN** MBID A is the listening_mbid of one artist
- **THEN** no other artist has A as its mbid or its listening_mbid

#### Scenario: Artist chosen among namesakes
- **WHEN** an artist is registered from a fan's choice of namesake B
- **THEN** its mbid is B and it has no listening_mbid

### Requirement: An artist is offered when verified and active, and by name search when its namesakes are recorded
An Artist SHALL be offered to fans in charts and similar artists only when its mbid_status is Verified and its activity_ended is false. In name search an Artist SHALL be offered when it is offered in charts, and also when its mbid_status is Ambiguous and it has at least one mbid_candidate, whatever its activity_ended: a fan then chooses which recorded namesake they mean.

#### Scenario: Verified and active
- **WHEN** an artist's mbid_status is Verified and activity_ended is false
- **THEN** it is offered in name search, charts and similar artists

#### Scenario: Not verified
- **WHEN** an artist's mbid_status is Unverified
- **THEN** it is not offered, whatever its activity_ended

#### Scenario: Ambiguous with recorded namesakes
- **WHEN** an artist's mbid_status is Ambiguous and it has two mbid_candidates
- **THEN** it is offered in name search only, not in charts or similar artists, whatever its activity_ended

#### Scenario: Ambiguous without recorded namesakes
- **WHEN** an artist's mbid_status is Ambiguous and it has no mbid_candidates
- **THEN** it is not offered

#### Scenario: Activity ended
- **WHEN** an artist's mbid_status is Verified and activity_ended is true
- **THEN** it is not offered

### Requirement: A new artist starts without images
A new Artist SHALL get a fresh unique id and SHALL start with no fanart, no fanart_sync_time and no official_site_check_time. Its listening_mbid SHALL be the MBID the listening service returned for it (none for an artist registered from a fan's choice among namesakes), and its mbid_status SHALL be Unverified unless it is created with its MBID already verified or found ambiguous. Its activity_ended SHALL be false unless it is created Verified with the activity status the music catalog gives for its mbid.

#### Scenario: New artist
- **WHEN** an artist is created from a name and an MBID
- **THEN** it has a fresh id, that name, that MBID as its mbid and its listening_mbid, mbid_status Unverified, no fanart, no fanart_sync_time, no official_site_check_time and activity_ended false

#### Scenario: Two new artists
- **WHEN** two artists are created from the same name and MBID
- **THEN** their ids differ

#### Scenario: New artist created verified
- **WHEN** an artist is created from a name, listening MBID A, MBID B, mbid_status Verified and activity ended true
- **THEN** its listening_mbid is A, its mbid is B, its mbid_status is Verified and its activity_ended is true

#### Scenario: New artist chosen among namesakes
- **WHEN** an artist is created from a fan's choice of namesake with MBID B, mbid_status Verified and activity ended false
- **THEN** its mbid is B, it has no listening_mbid, its mbid_status is Verified, and it has no fanart
