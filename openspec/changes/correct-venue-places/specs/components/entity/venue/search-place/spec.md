## MODIFIED Requirements

### Requirement: Places in order of relevance

SearchPlace SHALL return the places the catalog finds for the name and admin area, except those that are no hall (see "Only places that can be a hall"), most relevant first, and SHALL return no place and no error when the catalog has no match. It SHALL fail with Unavailable when the catalog cannot be reached. It SHALL NOT choose among the places; Venue.SelectPlace does.

#### Scenario: Known venue
- **WHEN** "日本武道館" with JP-13 is searched
- **THEN** the places found are returned, each with its place id and canonical name, most relevant first

#### Scenario: No match
- **WHEN** the catalog has no match
- **THEN** no place is returned and there is no error

## ADDED Requirements

### Requirement: Only places that can be a hall

SearchPlace SHALL leave out every found place that is an area (a country, region, city, town or district), a road, a crossing, or a station, stop or airport of public transport, also when it has the searched name. When nothing else is found, it SHALL return no place and no error.

#### Scenario: Road found before the hall
- **WHEN** the catalog finds a road first and a live house second for "郡山#9" in JP-07
- **THEN** only the live house is returned

#### Scenario: Name of a city
- **WHEN** "Berlin, Germany" is searched in DE-BE and the catalog finds only the city
- **THEN** no place is returned and there is no error

#### Scenario: Stop with the name of a hall
- **WHEN** "Terminal 5" is searched in US-NY and the catalog finds a tram stop first and an event venue second
- **THEN** only the event venue is returned
