## ADDED Requirements

### Requirement: Replace a venue's coordinates

SetCoordinates SHALL take a Venue id and coordinates with their fetch time and replace the Venue's coordinates and fetch time with them. It SHALL leave the Venue's other attributes, the place id included, unchanged, and SHALL fail with NotFound when no Venue has the id.

#### Scenario: Refreshed coordinates
- **WHEN** a Venue's coordinates were fetched at 2026-11-01 04:00 UTC and SetCoordinates is given new coordinates fetched at 2026-11-24 04:00 UTC
- **THEN** the Venue holds the new coordinates with the fetch time 2026-11-24 04:00 UTC and keeps its place id

#### Scenario: Unknown venue
- **WHEN** no Venue has the given id
- **THEN** SetCoordinates fails with NotFound

## REMOVED Requirements

### Requirement: Replace or remove a venue's coordinates

**Reason**: Coordinates are no longer removed while the place id stays, so nothing removes them through SetCoordinates.
**Migration**: "Replace a venue's coordinates" keeps the replacement; Venue.ReplacePlace removes the coordinates together with the place id.
