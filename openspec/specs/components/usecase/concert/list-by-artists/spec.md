# List By Artists

## Purpose

ListByArtists gives any caller, signed in or not, the Concerts of chosen Artists, grouped by date and sorted into HOME, NEARBY and AWAY relative to a home area the caller supplies.

## Requirements

### Requirement: Chosen artists' concerts in proximity groups

ListByArtists SHALL take the Artists' Concerts (Concert.ListByArtists), past and upcoming, from reads no older than "ListByArtists reads only the artists it has no recent read for" allows, and return them, each once, as proximity groups relative to the supplied home area (Concert.GroupByDateAndProximity), in date order. No Concerts SHALL yield no groups.

#### Scenario: Concerts across two dates

- **WHEN** the chosen Artists have Concerts on two dates
- **THEN** two proximity groups are returned, earlier date first

#### Scenario: No concerts

- **WHEN** none of the chosen Artists has a Concert
- **THEN** no groups are returned, without error

### Requirement: The home's reference point is its Area's

ListByArtists SHALL resolve the supplied home area's level-1 code (Area.Resolve) and classify the Concerts relative to a home area whose centroid is the returned Area's reference point.

#### Scenario: Home given by prefecture only
- **WHEN** the home area is JP-40
- **THEN** the reference point of the Area JP-40 is used and a Concert 80 km away in JP-41 is NEARBY

#### Scenario: Overseas home
- **WHEN** the home area is US-CA and the Area US-CA has a reference point
- **THEN** that reference point is used and a Concert 150 km away in US-NV is NEARBY

#### Scenario: No home area
- **WHEN** no home area is supplied
- **THEN** every Concert is AWAY

### Requirement: A home area without a reference point matches by admin area only

When Area.Resolve fails with NotFound or InvalidArgument for the home area's level-1 code, when it returns an Area whose code differs from the level-1 code, or when the Area has no reference point, the home area SHALL have no centroid, so only admin-area matches are HOME and everything else is AWAY; ListByArtists SHALL NOT fail for it. Any other failure of Area.Resolve SHALL fail ListByArtists.

#### Scenario: Area without a reference point
- **WHEN** the home area's Area has no reference point
- **THEN** Concerts in that admin area are HOME and every other Concert is AWAY

#### Scenario: Code that is no first-level Area
- **WHEN** the home area's level-1 code is JP-99
- **THEN** Concerts outside that admin area are AWAY and ListByArtists does not fail

### Requirement: ListByArtists reads only the artists it has no recent read for

ListByArtists SHALL answer the Concerts of each Artist from a read of them sent less than 60 seconds before, one that it or ConcertUseCase.ListByArtist sent, and SHALL read the other Artists together with one Concert.ListByArtists. Calls made while a read is under way SHALL share it. A failed read SHALL NOT be reused.

#### Scenario: Some artists read recently

- **WHEN** ListByArtists is called for Artist A, and 10 seconds later for A and B
- **THEN** the second call reads only B and returns the Concerts of both

#### Scenario: Concert of two chosen artists read at different times

- **WHEN** a Concert has the performers A and B, A's Concerts were read before B's, and ListByArtists is called for both
- **THEN** the Concert is returned once

#### Scenario: Another home area

- **WHEN** ListByArtists is called for an Artist with the home area JP-13, and within 60 seconds with JP-40
- **THEN** the second call reads no Concerts and groups them for JP-40

#### Scenario: Failed read

- **WHEN** a read fails with Unavailable and ListByArtists is called again
- **THEN** the Artists are read again
