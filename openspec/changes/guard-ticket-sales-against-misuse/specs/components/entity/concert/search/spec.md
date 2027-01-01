## ADDED Requirements

### Requirement: A source page that is no web page is left out

When a source page Search found does not fit "The source page is a web page" (entity/series), Search SHALL return the Concerts without a source page, since a date and a venue are still of use to fans.

#### Scenario: Unusable address

- **WHEN** the search finds a Concert whose source page has no host
- **THEN** the Concert is returned without a source page
