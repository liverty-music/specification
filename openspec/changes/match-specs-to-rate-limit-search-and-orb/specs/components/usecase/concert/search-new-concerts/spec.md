## RENAMED Requirements

- FROM: `### Requirement: A passing failure of a check read or of the status update is tried again`
- TO: `### Requirement: A passing failure of a later read or of the status update is tried again`

## MODIFIED Requirements

### Requirement: A passing failure of a later read or of the status update is tried again

When a read an attempt makes between the check and its call to Concert.Search fails with Unavailable or DeadlineExceeded, it SHALL be tried again as long as Concert.Search may still be called, and the attempt is not a busy one. A failure of the status update with Unavailable or DeadlineExceeded SHALL be tried again until the status is written, because a ConcertSearch left pending keeps the Artist from being searched.

#### Scenario: Status write fails for a moment
- **WHEN** a background search ends and the status update fails with Unavailable once
- **THEN** the update is tried again, and one concert search completed signal is sent

#### Scenario: Read fails for a whole day
- **WHEN** the read of the Artist's upcoming Concerts fails with Unavailable on every try until 20 hours after the search time
- **THEN** the ConcertSearch is failed, and Concert.Search was not called
