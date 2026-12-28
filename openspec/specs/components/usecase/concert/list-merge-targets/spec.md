# components/usecase/concert/list-merge-targets Specification

## Purpose

ConcertUseCase.ListMergeTargets gives an admin the Concerts one Concert may be the same as.

## Requirements

### Requirement: Concerts that may be the same

ListMergeTargets SHALL take a Concert and return the other Concerts on its local date that are at its Venue (Concert.FindEventsByVenueAndDate) or at which one of its Artists performs (Concert.FindEventsByArtistAndDate), once each, earliest first. It SHALL fail with NotFound when no Concert has the id.

#### Scenario: Another Artist at the same venue
- **WHEN** a Concert of HYDE and a Concert of L'Arc〜en〜Ciel are at one Venue on one date
- **THEN** ListMergeTargets for the first returns the second

#### Scenario: Same Artist at another venue
- **WHEN** the Artist has Concerts at two Venues on one date
- **THEN** each is a merge target of the other

#### Scenario: Nothing alike
- **WHEN** no other Concert is at the Venue or of its Artists on the date
- **THEN** an empty list is returned

#### Scenario: Unknown concert
- **WHEN** no Concert has the id
- **THEN** it fails with NotFound
