# components/entity/artist/mark-mbid-ambiguous Specification

## Purpose
Records that a registered artist's MBID could not be verified automatically because several catalog artists share its name, together with the catalog artists that were compared, so an admin decides which one it is and sees what the decision was based on.

## Requirements

### Requirement: MarkMBIDAmbiguous sets the status and records the candidates
MarkMBIDAmbiguous SHALL take an artist id and the CatalogArtists that were compared, and set the mbid_status of the artist with that id to Ambiguous and its mbid_candidates to them, in the given order, replacing any earlier ones, in one change; it SHALL change nothing else. It SHALL fail with NotFound when no artist has the id. Calling it for an artist already Ambiguous SHALL succeed and replace the candidates. It SHALL announce nothing.

#### Scenario: Unverified artist
- **WHEN** MarkMBIDAmbiguous is called for an Unverified artist with three candidates
- **THEN** its mbid_status is Ambiguous, its mbid_candidates are the three, in the given order, and its mbid, listening_mbid and name are unchanged

#### Scenario: Already ambiguous
- **WHEN** MarkMBIDAmbiguous is called for an artist whose mbid_status is Ambiguous, with other candidates
- **THEN** it succeeds and the artist's mbid_candidates are the new ones

#### Scenario: Unknown artist
- **WHEN** MarkMBIDAmbiguous is called with an id no artist has
- **THEN** it fails with NotFound
