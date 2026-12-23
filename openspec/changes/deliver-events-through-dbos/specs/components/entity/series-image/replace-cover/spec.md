## MODIFIED Requirements

### Requirement: Atomic cover switch

ReplaceCover SHALL make the given SeriesImage the Series' cover and remove the previous cover SeriesImage, together or not at all, and SHALL return the previous cover's id, or none when the Series had no cover. When the given SeriesImage is already the cover it SHALL change nothing and return none. When the current cover's upload was started after the upload of the given SeriesImage, it SHALL change nothing and fail with FailedPrecondition, also when both are cut over at the same time. It SHALL fail with NotFound when the Series does not exist.

#### Scenario: Replace a cover
- **WHEN** the Series' cover is M1 and M2 is cut over
- **THEN** M2 is the cover, M1 is removed, and M1's id is returned

#### Scenario: Repeated cut-over
- **WHEN** M2 is already the cover and M2 is cut over again
- **THEN** nothing changes and no id is returned

#### Scenario: Older image after a newer one
- **WHEN** M2 is the cover and M1, whose upload was started before that of M2, is cut over
- **THEN** ReplaceCover fails with FailedPrecondition and M2 stays the cover

#### Scenario: Two images at the same time
- **WHEN** M1 and M2, whose upload was started after that of M1, are cut over at the same time
- **THEN** M2 is the cover in the end

#### Scenario: Series gone
- **WHEN** the Series does not exist
- **THEN** ReplaceCover fails with NotFound
