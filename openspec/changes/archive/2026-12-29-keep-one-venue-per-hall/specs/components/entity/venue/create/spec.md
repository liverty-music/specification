## MODIFIED Requirements

### Requirement: Create is get-or-create

Create SHALL store the Venue and return its id when no Venue holds its place id and Venue.GetByListedName finds none for its listed venue name and admin area. When there is one, Create SHALL store nothing and return that Venue's id instead, including when a concurrent Create stored it first; it SHALL NOT fail with AlreadyExists.

#### Scenario: New venue
- **WHEN** no Venue holds the place id or the listed venue name and admin area
- **THEN** the Venue is stored and its id returned

#### Scenario: Place id already held
- **WHEN** a Venue with the same place id exists
- **THEN** Create returns the existing Venue's id and stores nothing

#### Scenario: Listed name and admin area already held
- **WHEN** a Venue with listed venue name "Zepp Osaka Bayside" and admin area JP-27 exists and another is created with the same pair and a different place id
- **THEN** Create returns the existing Venue's id

#### Scenario: Same listed name, different admin area
- **WHEN** a Venue lists "Zepp" in JP-13 and another listing "Zepp" in JP-27 is created
- **THEN** a second Venue is stored

#### Scenario: Concurrent create
- **WHEN** two Creates for the same place id run at once
- **THEN** both return the id of the one Venue stored

#### Scenario: Listed name is another listed name of a stored Venue
- **WHEN** a Venue in US-NY has "Terminal 5" among its other listed venue names and a Venue listed as "Terminal 5" in US-NY is created
- **THEN** Create returns the existing Venue's id and stores nothing

#### Scenario: Concurrent create under two spellings
- **WHEN** two Creates in DE-NW without a place id, one listed as "BLUE SHELL" and one as "Blue Shell", run at once
- **THEN** both return the id of the one Venue stored
