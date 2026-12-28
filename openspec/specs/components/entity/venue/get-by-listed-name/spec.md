# Venue.GetByListedName

## Purpose

Returns the Venue that has a given listed venue name in an admin area: the one whose listed venue name it is, or else the one that has it among its other listed venue names.

## Requirements

### Requirement: Exact listed name and admin area, both given

GetByListedName SHALL take a listed venue name and an admin area, fail with InvalidArgument when either is empty, and return the Venue whose admin area equals the given one and whose listed venue name, or one of whose other listed venue names, equals the given name exactly, case and whitespace included. It SHALL fail with NotFound when there is none.

#### Scenario: Match
- **WHEN** a Venue lists "日本武道館" in JP-13 and that pair is given
- **THEN** GetByListedName returns it

#### Scenario: Different case misses
- **WHEN** a Venue lists "Zepp Haneda" and "zepp haneda" is given with the same admin area
- **THEN** GetByListedName fails with NotFound

#### Scenario: Other admin area misses
- **WHEN** a Venue lists "Club X" in JP-13 and "Club X" is given with JP-27
- **THEN** GetByListedName fails with NotFound

#### Scenario: No admin area given
- **WHEN** "Club X" is given without an admin area
- **THEN** GetByListedName fails with InvalidArgument

#### Scenario: Name of a merged Venue
- **WHEN** the Venue listed as "日本ガイシホール" in JP-23 has "クロコくんホール(旧日本ガイシホール)" among its other listed venue names, and that name is given with JP-23
- **THEN** GetByListedName returns that Venue
