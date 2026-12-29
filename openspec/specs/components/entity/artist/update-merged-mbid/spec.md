# components/entity/artist/update-merged-mbid Specification

## Purpose

Gives a registered artist the MBID the music catalog merged its MBID into. Both name the same performer, so everything else about the artist stays, unlike UpdateMBID, which replaces the MBID of a namesake.

## Requirements

### Requirement: UpdateMergedMBID replaces only the MBID
UpdateMergedMBID SHALL take an artist id, the MBID that was merged and the MBID it was merged into, and set the artist's mbid to the latter. It SHALL change nothing else: the id, name, known names, listening_mbid, mbid_status, activity_ended, images, official site and check times stay. When the artist's mbid is no longer the merged MBID, it SHALL change nothing and succeed. It SHALL announce nothing.

#### Scenario: Merged MBID
- **WHEN** an artist with mbid A, listening_mbid A, images, an official site and followers is updated from A to B
- **THEN** its mbid is B, its listening_mbid is A, and its id, images, official site and followers are unchanged

#### Scenario: Merged into its own listening MBID
- **WHEN** an artist with mbid A and listening_mbid B is updated from A to B
- **THEN** its mbid and its listening_mbid are B

#### Scenario: MBID corrected in the meantime
- **WHEN** an admin replaced the artist's mbid A with C, and UpdateMergedMBID is then called from A to B
- **THEN** the artist keeps the mbid C and UpdateMergedMBID succeeds

### Requirement: UpdateMergedMBID keeps one artist per MBID
UpdateMergedMBID SHALL fail with AlreadyExists, changing nothing, when another artist has the MBID it was merged into as its mbid or its listening_mbid. It SHALL not run this check at the same time as the MBID check of Artist.Create or Artist.UpdateMBID: while one is running, the others wait.

#### Scenario: Both MBIDs registered
- **WHEN** one artist has mbid A, another has mbid B, and UpdateMergedMBID is called for the first from A to B
- **THEN** it fails with AlreadyExists and both artists are unchanged

#### Scenario: Registered at the same time
- **WHEN** UpdateMergedMBID gives an artist the MBID B while Create is called with an artist of MBID B
- **THEN** exactly one registered artist has the MBID B

### Requirement: UpdateMergedMBID rejects unknown artists and malformed MBIDs
UpdateMergedMBID SHALL fail with NotFound when no artist has the id, and with InvalidArgument when the MBID to store is not a UUID of 36 characters.

#### Scenario: Unknown artist
- **WHEN** UpdateMergedMBID is called with an id no artist has
- **THEN** it fails with NotFound

#### Scenario: Malformed MBID
- **WHEN** the MBID to store is not 36 characters long
- **THEN** it fails with InvalidArgument and nothing changes
