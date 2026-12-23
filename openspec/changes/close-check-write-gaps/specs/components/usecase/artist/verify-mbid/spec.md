## ADDED Requirements

### Requirement: VerifyMBID stores a decision only for the artist it looked up

VerifyMBID SHALL store its decision only while the artist is still Unverified and still has the mbid the decision was made for. When either changed during the lookups, as after ArtistUseCase.CorrectMBID, VerifyMBID SHALL change nothing and succeed.

#### Scenario: MBID corrected during the lookups
- **WHEN** an admin sets the artist's MBID to X while VerifyMBID is looking the artist up and decides for Y
- **THEN** the artist stays Verified with mbid X, and VerifyMBID succeeds
