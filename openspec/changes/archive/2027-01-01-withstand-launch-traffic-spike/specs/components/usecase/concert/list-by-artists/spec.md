# Spec Delta

## MODIFIED Requirements

### Requirement: Chosen artists' concerts in proximity groups

ListByArtists SHALL take the Artists' Concerts (Concert.ListByArtists), past and upcoming, from reads no older than "ListByArtists reads only the artists it has no recent read for" allows, and return them, each once, as proximity groups relative to the supplied home area (Concert.GroupByDateAndProximity), in date order. No Concerts SHALL yield no groups.

#### Scenario: Concerts across two dates

- **WHEN** the chosen Artists have Concerts on two dates
- **THEN** two proximity groups are returned, earlier date first

#### Scenario: No concerts

- **WHEN** none of the chosen Artists has a Concert
- **THEN** no groups are returned, without error

## ADDED Requirements

### Requirement: ListByArtists reads only the artists it has no recent read for

ListByArtists SHALL answer the Concerts of each Artist from a read of them sent less than 60 seconds before, one that it or ConcertUseCase.ListByArtist sent, and SHALL read the other Artists together with one Concert.ListByArtists. Calls made while a read is under way SHALL share it. A failed read SHALL NOT be reused.

#### Scenario: Some artists read recently

- **WHEN** ListByArtists is called for Artist A, and 10 seconds later for A and B
- **THEN** the second call reads only B and returns the Concerts of both

#### Scenario: Concert of two chosen artists read at different times

- **WHEN** a Concert has the performers A and B, A's Concerts were read before B's, and ListByArtists is called for both
- **THEN** the Concert is returned once

#### Scenario: Another home area

- **WHEN** ListByArtists is called for an Artist with the home area JP-13, and within 60 seconds with JP-40
- **THEN** the second call reads no Concerts and groups them for JP-40

#### Scenario: Failed read

- **WHEN** a read fails with Unavailable and ListByArtists is called again
- **THEN** the Artists are read again
