# components/entity/venue/replace-place Specification

## Purpose

Gives a Venue another place of the map catalog with that place's coordinates, or removes the place it has, when the catalog no longer has the Venue's place.

## Requirements

### Requirement: Replace or remove a venue's place

ReplacePlace SHALL take a Venue id and either a place id, with the place's coordinates and their fetch time when it has coordinates, or no place. Given a place, it SHALL replace the Venue's place id, coordinates and fetch time together, leaving no coordinates when none are given; given none, it SHALL remove all three. It SHALL leave the Venue's other attributes unchanged, and SHALL fail with NotFound when no Venue has the id.

#### Scenario: Place replaced
- **WHEN** a Venue holds place id P1 with coordinates and ReplacePlace is given place id P2 with coordinates fetched at 2026-12-28 19:00 UTC
- **THEN** the Venue holds P2 and the new coordinates with that fetch time, and keeps its name, listed venue name, admin area and time zone

#### Scenario: New place without coordinates
- **WHEN** a Venue holds place id P1 with coordinates and ReplacePlace is given place id P2 without coordinates
- **THEN** the Venue holds P2 and has no coordinates and no fetch time

#### Scenario: Place removed
- **WHEN** a Venue holds place id P1 with coordinates and ReplacePlace is given no place
- **THEN** the Venue has no place id, no coordinates and no fetch time

#### Scenario: Unknown venue
- **WHEN** no Venue has the given id
- **THEN** ReplacePlace fails with NotFound

### Requirement: A place held by another venue is refused

ReplacePlace SHALL fail with AlreadyExists and change nothing when another Venue holds the given place id.

#### Scenario: Place held by another venue
- **WHEN** Venue A holds place id P1, Venue B holds P2 and ReplacePlace is given P2 for Venue A
- **THEN** it fails with AlreadyExists, and A keeps P1 and B keeps P2
