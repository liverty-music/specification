# components/usecase/concert/merge Specification

## Purpose

ConcertUseCase.Merge lets an admin make one Concert of two that turned out to be the same, keeping everything fans and the Organizer attached to either.

## Requirements

### Requirement: An admin merges two concerts

Merge SHALL take the Concert to remove and the Concert to keep and merge the first into the second (Concert.Merge). It SHALL fail with InvalidArgument when either id is missing, and SHALL return a failure of Concert.Merge unchanged.

#### Scenario: One concert found for two Artists
- **WHEN** an admin merges HYDE's Concert into L'Arc〜en〜Ciel's at the same Venue and date
- **THEN** one Concert with both performers remains, and fans who tracked either track it

#### Scenario: Missing id
- **WHEN** Merge is called without the Concert to keep
- **THEN** it fails with InvalidArgument and nothing changes

#### Scenario: Merge refused
- **WHEN** Concert.Merge fails with FailedPrecondition
- **THEN** Merge fails with FailedPrecondition and nothing changes
