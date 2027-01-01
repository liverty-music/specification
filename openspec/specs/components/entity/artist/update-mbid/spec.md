# components/entity/artist/update-mbid Specification

## Purpose
Replaces the MBID of a registered artist whose MBID names a namesake, keeps the replaced MBID so a later search still finds the artist, and clears what was read from the namesake.

## Requirements

### Requirement: UpdateMBID replaces the MBID and marks it verified
UpdateMBID SHALL take an artist id, an MBID and the music catalog's name and activity status for that MBID, and set, in one change, the artist's mbid to the MBID, its name to the given name, its activity_ended to the given status, its mbid_status to Verified and its mbid_candidates to none, keeping its listening_mbid. All of them are stored or none. It SHALL announce nothing.

#### Scenario: New MBID
- **WHEN** UpdateMBID is called for an Unverified artist with mbid A and listening_mbid A, with MBID B
- **THEN** the artist's mbid is B, its listening_mbid is A, its name and activity_ended are the given ones, and its mbid_status is Verified

#### Scenario: Second correction
- **WHEN** the artist's mbid is B and its listening_mbid is A, and UpdateMBID is called with C
- **THEN** its mbid is C and its listening_mbid is A

#### Scenario: Back to an earlier MBID
- **WHEN** the artist's mbid is B and its listening_mbid is A, and UpdateMBID is called with A
- **THEN** its mbid is A and its listening_mbid is A

#### Scenario: Candidates removed
- **WHEN** UpdateMBID is called for an Ambiguous artist that has mbid_candidates
- **THEN** its mbid_status is Verified and it has no mbid_candidates

### Requirement: UpdateMBID refuses an unknown artist and a malformed or taken MBID
UpdateMBID SHALL fail with NotFound when no artist has the id, with InvalidArgument when the given MBID is not a UUID of 36 characters, and with AlreadyExists, changing nothing, when another artist has the given MBID as its mbid or its listening_mbid.

#### Scenario: MBID of another artist
- **WHEN** another artist has the given MBID as its mbid or its listening_mbid
- **THEN** UpdateMBID fails with AlreadyExists and the artist keeps its mbid and mbid_status

#### Scenario: Unknown artist
- **WHEN** UpdateMBID is called with an id no artist has
- **THEN** it fails with NotFound

#### Scenario: Malformed MBID
- **WHEN** the given MBID is not 36 characters long
- **THEN** it fails with InvalidArgument and nothing changes

### Requirement: UpdateMBID keeps the images and site when given the artist's own MBID
Given the artist's own mbid, UpdateMBID SHALL set the name, activity_ended and mbid_status (the name and activity_ended to the given ones, mbid_status to Verified), clear mbid_candidates and clear nothing else (the images, official site and check times describe the same person).

#### Scenario: Own MBID
- **WHEN** UpdateMBID is called for an Ambiguous artist with its current mbid
- **THEN** its mbid_status becomes Verified, its name and activity_ended are the given ones, and its images and official site are kept

### Requirement: UpdateMBID clears what came from the replaced MBID
When UpdateMBID changes the MBID, it SHALL in the same change remove the artist's images (fanart) and fanart_sync_time, remove its official_site_check_time and remove its official site, so that none of them still describes the person of the replaced MBID; activity_ended takes the given status.

#### Scenario: Namesake's details removed
- **WHEN** an artist with images, an official site, an official_site_check_time and activity_ended true has its MBID replaced, with activity status false given
- **THEN** it has no images, no fanart_sync_time, no official site and no official_site_check_time, and activity_ended is false

### Requirement: UpdateMBID cannot race with a registration
UpdateMBID and Artist.Create SHALL not run their MBID checks at the same time: while one is running, the other waits. After UpdateMBID has given an artist an mbid, a Create of that MBID or of the artist's listening_mbid SHALL return that artist and register nothing.

#### Scenario: Registered at the same time
- **WHEN** UpdateMBID changes the mbid of an artist with listening_mbid A while Create is called with an artist of MBID A
- **THEN** Create returns the corrected artist and no artist is registered with MBID A

### Requirement: UpdateMBID stores the known names of the artist it names
UpdateMBID SHALL take the known names of the artist the given MBID names and replace the artist's known_names with them, adding the stored name when it is missing, in the same change as the MBID, name and status: all are stored or none.

#### Scenario: Corrected artist
- **WHEN** UpdateMBID replaces a namesake's MBID, with the right artist's known names
- **THEN** the artist is found by those names and no longer by the namesake's aliases

#### Scenario: Refused change
- **WHEN** UpdateMBID fails with AlreadyExists
- **THEN** the artist keeps its known_names
