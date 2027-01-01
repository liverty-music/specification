## ADDED Requirements

### Requirement: A completed batch records the find

When a batch completes, CreateFromDiscovered SHALL record the find for its Artist (ConcertSearch.MarkFound), together with what the batch stored: both are kept or neither is. A batch that stages every event for review, or finds every event already stored, completes as well: a repeated search would find the same concerts again. A batch that fails SHALL leave the last find time unchanged.

#### Scenario: Batch completes

- **WHEN** a batch publishes two events of an Artist
- **THEN** the last find time of the Artist's ConcertSearch is the time the batch stored them

#### Scenario: Everything is staged for review

- **WHEN** a batch stages its only event for review
- **THEN** the last find time of the Artist's ConcertSearch is the time the batch staged it

#### Scenario: Everything is already stored

- **WHEN** the only event of a batch is one the Artist already has
- **THEN** nothing is added, and the last find time of the Artist's ConcertSearch is the time the batch completed

#### Scenario: Batch fails

- **WHEN** Concert.Create fails with Internal for a batch
- **THEN** the batch fails, nothing of it is stored, and the last find time of the Artist's ConcertSearch is unchanged

#### Scenario: The find cannot be recorded

- **WHEN** ConcertSearch.MarkFound fails with Internal at the end of a batch
- **THEN** the batch fails and none of its events is stored

#### Scenario: An admin runs a failed batch again

- **WHEN** a batch failed, an admin runs it again and it completes
- **THEN** the last find time of the Artist's ConcertSearch is the time of the second run
