## ADDED Requirements

### Requirement: A date can be only a discovered event of the Organizer's own artists

For a date that names a discovered Event, CreateDraft SHALL fail with FailedPrecondition, storing nothing, unless the Event and the date share a performer the Organizer represents and no performer of the Event is represented by another Organizer. The failure SHALL NOT say which performer is represented by whom.

#### Scenario: Concert of another artist

- **WHEN** a date names a discovered Event at the same Venue and date whose performers are not among the date's performers
- **THEN** it fails with FailedPrecondition and the Event is unchanged

#### Scenario: Festival with other artists

- **WHEN** a discovered Event has three performers, the Organizer represents one of them, names that one on the date, and nobody represents the other two
- **THEN** the Event is prepared by the Organizer

#### Scenario: Joint concert with another Organizer's artist

- **WHEN** one performer of the discovered Event is represented by another Organizer
- **THEN** it fails with FailedPrecondition
