## ADDED Requirements

### Requirement: An Artist's id tells when it was registered

An Artist's id SHALL be a UUIDv7 made when the Artist is registered, so the time in the id is the time of registration. Correcting the MBID or refreshing the Artist SHALL NOT change the id.

#### Scenario: Artist registered

- **WHEN** an Artist is registered on 10 January at 12:00
- **THEN** the time in its id is 10 January at 12:00
