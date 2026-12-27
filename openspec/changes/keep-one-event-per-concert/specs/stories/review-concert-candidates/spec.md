## ADDED Requirements

### Requirement: A second listing of a day is settled by a person

A concert found beside another Concert of the same Artist or at the same Venue on one date SHALL reach the catalog as a Concert of its own only when one search listed both or an admin chose publish as another show in ConcertCandidateUseCase.Approve. Two Concerts that turn out to be one SHALL be made one with ConcertUseCase.Merge.

#### Scenario: Start time corrected through the queue
- **WHEN** a Concert at 17:00 is found again at 19:00 only, and the admin approves the ConcertCandidate choosing adopt the candidate
- **THEN** there is one Concert, at 19:00, and the fans who tracked it still do

#### Scenario: Matinee announced later
- **WHEN** a Concert at 18:00 exists, a later search lists only 13:00 there, and the admin chooses publish as another show
- **THEN** there are two Concerts on that day

#### Scenario: Two concerts turn out to be one
- **WHEN** an admin merges a Concert into another of the same date
- **THEN** ListByArtist returns one Concert for the performers of both, and fans who tracked either track it
