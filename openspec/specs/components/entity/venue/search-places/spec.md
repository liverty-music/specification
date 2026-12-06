# components/entity/venue/search-places Specification

## Purpose
Looks up a venue name typed by a member in an external map catalog and returns the candidate places to choose from, each with its place id, canonical name and address.

## Requirements

### Requirement: Up to 5 candidates, best first

SearchPlaces SHALL take a text of 2 to 100 characters, which may be only the beginning of a name as the member types it, and return at most 5 places, best match first, each with its place id, its canonical name in Japanese when the catalog has one, and its address. Places in Japan SHALL rank before places elsewhere for the same match. It SHALL return an empty list when the catalog has no match, and SHALL fail with Unavailable when the catalog cannot be reached.

#### Scenario: Known venue

- **WHEN** "Zepp Haneda" is searched
- **THEN** at most 5 places are returned and the first is Zepp Haneda with its place id and its address in Japanese

#### Scenario: Beginning of a name

- **WHEN** "LIQUIDRO" is searched
- **THEN** LIQUIDROOM is among the places returned

#### Scenario: No match

- **WHEN** the catalog has no place matching the text
- **THEN** an empty list is returned

#### Scenario: Catalog down

- **WHEN** the catalog cannot be reached
- **THEN** SearchPlaces fails with Unavailable

### Requirement: A spent request limit fails

SearchPlaces SHALL fail with ResourceExhausted when the catalog refuses the search because a limit on requests is spent.

#### Scenario: Request limit spent

- **WHEN** the catalog refuses the search because the request limit is spent
- **THEN** SearchPlaces fails with ResourceExhausted
