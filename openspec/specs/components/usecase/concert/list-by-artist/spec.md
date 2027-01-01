# List By Artist

## Purpose

ListByArtist returns every Concert in which the given Artist performs — past and upcoming, oldest first — each with its Venue, Series, listed venue name and performers. Concerts of first-party Series that are not publicly visible are left out.

## Requirements

### Requirement: All of an artist's visible concerts

ListByArtist SHALL return the Artist's Concerts of every date (Concert.ListByArtist), from a read no older than "ListByArtist answers from a read at most 60 seconds old" allows. An Artist with no Concerts, and an Artist that does not exist, SHALL yield an empty list, not an error.

#### Scenario: Past concerts included

- **WHEN** the Artist performed last month and performs next month
- **THEN** both Concerts are returned, last month's first

#### Scenario: No concerts

- **WHEN** the Artist has no Concert
- **THEN** an empty list is returned

#### Scenario: Unknown artist

- **WHEN** no Artist has the given id
- **THEN** an empty list is returned

#### Scenario: Missing artist

- **WHEN** no Artist id is given
- **THEN** ListByArtist fails with InvalidArgument

### Requirement: ListByArtist answers from a read at most 60 seconds old

ListByArtist SHALL answer from a read of the Artist's Concerts sent less than 60 seconds before, one that it or ConcertUseCase.ListByArtists sent, and calls made while such a read is under way SHALL share it. A failed read SHALL NOT be reused.

#### Scenario: Second call within 60 seconds

- **WHEN** ListByArtist is called for an Artist, and again 59 seconds later
- **THEN** the second call returns the first call's Concerts without a read

#### Scenario: Concert cancelled after a read

- **WHEN** ListByArtist is called for an Artist, one of its Concerts is cancelled, and ListByArtist is called 60 seconds after the first call
- **THEN** the cancelled Concert is not returned

#### Scenario: Read by ListByArtists

- **WHEN** ListByArtists read an Artist's Concerts, and ListByArtist is called for that Artist within 60 seconds
- **THEN** it returns those Concerts without a read

#### Scenario: Many calls at once

- **WHEN** 100 calls for one Artist arrive while no read is at most 60 seconds old
- **THEN** one read is sent, and every call returns its Concerts

#### Scenario: Failed read

- **WHEN** a read fails with Unavailable and ListByArtist is called again
- **THEN** the Concerts are read again

### Requirement: The reads kept for reuse have a bound

The reads that ListByArtist and ListByArtists keep for reuse SHALL hold at most 10,000 Artists and Concerts together. When a new read would take them over, the oldest SHALL be dropped first and read again at the next call, so that asking for many Artists cannot exhaust the memory.

#### Scenario: More Concerts than are kept

- **WHEN** reads of two Artists hold more than 10,000 Artists and Concerts together, and ListByArtist is called for the first again within 60 seconds
- **THEN** its Concerts are read again
