# Spec Delta

## ADDED Requirements

### Requirement: An artist's hero is recorded by the catalog image it was made from
An Artist's hero_fanart_image_id SHALL be the catalog id of the background image its ArtistHero was made from, and SHALL be absent when the artist has no hero. It SHALL NOT be changed by recording a new check of the artist's images: the hero stays what it was made from until the hero is replaced or removed.

#### Scenario: Images checked again
- **WHEN** an artist with hero_fanart_image_id A has its images checked again and its best background is now B
- **THEN** its hero_fanart_image_id is still A

#### Scenario: No hero
- **WHEN** an artist's hero was never made
- **THEN** it has no hero_fanart_image_id

## MODIFIED Requirements

### Requirement: A new artist starts without images
A new Artist SHALL get a fresh unique id and SHALL start with no fanart, no fanart_sync_time, no hero_fanart_image_id and no official_site_check_time. Its listening_mbid SHALL be the MBID the listening service returned for it (none for an artist registered from a fan's choice among namesakes), and its mbid_status SHALL be Unverified unless it is created with its MBID already verified or found ambiguous. Its activity_ended SHALL be false unless it is created Verified with the activity status the music catalog gives for its mbid.

#### Scenario: New artist
- **WHEN** an artist is created from a name and an MBID
- **THEN** it has a fresh id, that name, that MBID as its mbid and its listening_mbid, mbid_status Unverified, no fanart, no fanart_sync_time, no hero_fanart_image_id, no official_site_check_time and activity_ended false

#### Scenario: Two new artists
- **WHEN** two artists are created from the same name and MBID
- **THEN** their ids differ

#### Scenario: New artist created verified
- **WHEN** an artist is created from a name, listening MBID A, MBID B, mbid_status Verified and activity ended true
- **THEN** its listening_mbid is A, its mbid is B, its mbid_status is Verified and its activity_ended is true

#### Scenario: New artist chosen among namesakes
- **WHEN** an artist is created from a fan's choice of namesake with MBID B, mbid_status Verified and activity ended false
- **THEN** its mbid is B, it has no listening_mbid, its mbid_status is Verified, and it has no fanart
