# components/entity/artist/verify-mbid Specification

## Purpose
Stores the outcome of a check of an artist's MBID as Artist.UpdateMBID does, but only while the artist is still the one the check looked up, so a decision an admin made during the lookups stays.

## Requirements

### Requirement: VerifyMBID updates the MBID only while the artist is the one looked up
VerifyMBID SHALL take an artist id, the MBID the check looked up, and the MBID, name, activity status and known names Artist.UpdateMBID takes. While the artist is Unverified and its mbid is the one looked up, it SHALL do what Artist.UpdateMBID does, with the same failures, and report that it stored the outcome. Otherwise it SHALL change nothing, succeed and report that it stored nothing. The check and the change SHALL be one, so that no other change of the artist's MBID runs between them.

#### Scenario: Unverified artist
- **WHEN** VerifyMBID is called for an Unverified artist with mbid A, looked up as A, with MBID B
- **THEN** the artist's mbid is B, its name is the given one, its mbid_status is Verified, and VerifyMBID reports that it stored the outcome

#### Scenario: Decided meanwhile
- **WHEN** VerifyMBID is called for an artist that an admin made Verified with another MBID after the lookup
- **THEN** the artist keeps the admin's MBID and name, and VerifyMBID succeeds and reports that it stored nothing

#### Scenario: Unknown artist
- **WHEN** VerifyMBID is called with an id no artist has
- **THEN** it fails with NotFound
