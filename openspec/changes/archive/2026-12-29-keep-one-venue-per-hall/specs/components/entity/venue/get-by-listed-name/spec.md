## REMOVED Requirements

### Requirement: Exact listed name and admin area, both given

**Reason**: a hall whose name a source spelled in another letter case or spacing was not found and got a second Venue.

**Migration**: "Same listed venue and admin area, both given" replaces it.

## ADDED Requirements

### Requirement: Same listed venue and admin area, both given

GetByListedName SHALL take a listed venue name and an admin area, fail with InvalidArgument when the admin area is empty or the name is missing (see Venue, "Listed venue name normalization"), and return the Venue of that admin area whose listed venue name, or one of whose other listed venue names, names the same venue (see Venue, "Same listed venue"). A Venue whose own listed venue name matches SHALL win over one that matches by another. It SHALL fail with NotFound when there is none.

#### Scenario: Match
- **WHEN** a Venue lists "日本武道館" in JP-13 and that pair is given
- **THEN** GetByListedName returns it

#### Scenario: Another letter case matches
- **WHEN** a Venue lists "BLUE SHELL" in DE-NW and "Blue Shell" is given with DE-NW
- **THEN** GetByListedName returns that Venue

#### Scenario: Another venue misses
- **WHEN** a Venue lists "Zepp Haneda" in JP-13 and "Zepp DiverCity" is given with JP-13
- **THEN** GetByListedName fails with NotFound

#### Scenario: Other admin area misses
- **WHEN** a Venue lists "Club X" in JP-13 and "Club X" is given with JP-27
- **THEN** GetByListedName fails with NotFound

#### Scenario: No admin area given
- **WHEN** "Club X" is given without an admin area
- **THEN** GetByListedName fails with InvalidArgument

#### Scenario: Name that names no venue
- **WHEN** "TBA" is given with JP-13
- **THEN** GetByListedName fails with InvalidArgument

#### Scenario: Name of a merged Venue
- **WHEN** the Venue listed as "日本ガイシホール" in JP-23 has "クロコくんホール(旧日本ガイシホール)" among its other listed venue names, and that name is given with JP-23
- **THEN** GetByListedName returns that Venue

#### Scenario: Own name wins
- **WHEN** one Venue in JP-13 is listed as "HALL X", another has "Hall X" among its other listed venue names, and "Hall X" is given with JP-13
- **THEN** GetByListedName returns the Venue listed as "HALL X"
