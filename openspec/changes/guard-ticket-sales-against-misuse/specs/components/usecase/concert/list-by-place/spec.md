## ADDED Requirements

### Requirement: Only concerts the Organizer may prepare are listed

ListByPlace SHALL leave out a Concert with no performer that the caller's Organizer represents (Organizer.ListArtists), and a Concert with a performer that another Organizer represents, because the member could not prepare it.

#### Scenario: Concert of an artist the Organizer does not represent

- **WHEN** the only discovered Concert there is one of an Artist the Organizer does not represent
- **THEN** an empty list is returned

#### Scenario: Two concerts on one day

- **WHEN** an afternoon concert of a represented Artist and an evening concert of another Artist are at the place on that date
- **THEN** only the afternoon concert is returned
