# Geo Location

## Purpose

A GeoLocation is a reference point — the code of a first-level Area and, when known, the latitude and longitude of that Area's reference point — against which Concerts are classified HOME, NEARBY or AWAY. A caller names only the Area; the point is looked up for it. A GeoLocation says nothing about whose location it is.

| attribute | meaning | constraint |
|-----------|---------|------------|
| latitude | WGS 84 degrees north | optional, present exactly when longitude is |
| longitude | WGS 84 degrees east | optional, present exactly when latitude is |
| admin area | the first-level Area of the reference point, compared with a Venue's admin area | required; in the form of a first-level Area code (`JP-13`, `HK`) |

## Requirements

### Requirement: Classified as a home area at the point

A Concert's proximity to a GeoLocation SHALL be its proximity to a home area whose level-1 code is the GeoLocation's admin area and whose centroid is the GeoLocation's point, or which has no centroid when the GeoLocation has no point.

#### Scenario: Same admin area
- **WHEN** a Concert's venue admin area equals the GeoLocation's admin area
- **THEN** the Concert is HOME relative to the GeoLocation

#### Scenario: Within 200 km of the point
- **WHEN** a Concert's venue is in a different admin area and 120 km from the GeoLocation's point
- **THEN** the Concert is NEARBY relative to the GeoLocation

#### Scenario: No point
- **WHEN** the GeoLocation has no point and a Concert's venue is in a different admin area 30 km away
- **THEN** the Concert is AWAY relative to the GeoLocation
