# components/entity/artist/mark-mbid-ambiguous Specification

## Purpose
Records that a registered artist's MBID could not be verified automatically because several catalog artists share its name, together with the catalog artists that were compared, so an admin decides which one it is and sees what the decision was based on.

## Requirements

### Requirement: MarkMBIDAmbiguous sets the status and records the candidates
MarkMBIDAmbiguous SHALL take an artist id, the MBID the check looked up and the CatalogArtists that were compared. While the artist is Unverified and its mbid is the one looked up, it SHALL set the artist's mbid_status to Ambiguous and its mbid_candidates to the CatalogArtists, in the given order, in one change, change nothing else, and report that it did. It SHALL announce nothing.

#### Scenario: Unverified artist
- **WHEN** MarkMBIDAmbiguous is called for an Unverified artist with three candidates
- **THEN** its mbid_status is Ambiguous, its mbid_candidates are the three, in the given order, and its mbid, listening_mbid and name are unchanged

### Requirement: MarkMBIDAmbiguous stores nothing for a decided or changed artist
When the artist with the given id is not Unverified or its mbid is not the MBID the check looked up, MarkMBIDAmbiguous SHALL change nothing, succeed and report that it stored nothing. It SHALL fail with NotFound when no artist has the id.

#### Scenario: Decided meanwhile
- **WHEN** MarkMBIDAmbiguous is called for an artist that an admin made Verified after the lookup
- **THEN** the artist stays Verified without mbid_candidates, and MarkMBIDAmbiguous succeeds and reports that it stored nothing

#### Scenario: Already ambiguous
- **WHEN** MarkMBIDAmbiguous is called for an artist whose mbid_status is Ambiguous, with other candidates
- **THEN** it succeeds, reports that it stored nothing, and the artist keeps its mbid_candidates

#### Scenario: Unknown artist
- **WHEN** MarkMBIDAmbiguous is called with an id no artist has
- **THEN** it fails with NotFound
