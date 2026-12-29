# components/entity/artist/rank-similar Specification

## Purpose

Works out, from what listeners played, which artists are similar to each artist: two artists are similar when the same people listen to both, and an artist everybody listens to counts for less.

## Requirements

### Requirement: A listener of an artist plays it often enough
RankSimilar SHALL count a person as a listener of an artist only when they played it at least 5 times and it is among the 300 artists they played most.

#### Scenario: Played four times
- **WHEN** a person played an artist 4 times
- **THEN** they are not counted as its listener

#### Scenario: Outside the most played
- **WHEN** an artist a person played 20 times is the 301st of the artists they played most
- **THEN** they are not counted as its listener

### Requirement: RankSimilar orders artists by shared listeners and discounts popularity
For every artist with at least 5 listeners, RankSimilar SHALL return the artists that share at least 3 listeners with it, highest score first, at most 100, never the artist itself. The score of B for A SHALL be the number of listeners A and B share, divided by the square root of (listeners of A × listeners of B) plus 20. Equal scores SHALL be ordered by more shared listeners, then by MBID. An artist with fewer than 5 listeners SHALL get no list.

#### Scenario: Close artist before a famous one
- **WHEN** A has 169 listeners, B has 27 of which 22 also listen to A, and C has 19,025 of which 83 also listen to A
- **THEN** B (score 0.251) comes before C (score 0.046)

#### Scenario: Few shared listeners
- **WHEN** two artists share 2 listeners
- **THEN** neither is in the other's list

#### Scenario: Artist with few listeners
- **WHEN** an artist has 4 listeners
- **THEN** RankSimilar returns no list for it

#### Scenario: More than 100 similar artists
- **WHEN** 140 artists share at least 3 listeners with an artist
- **THEN** its list holds the 100 with the highest scores

#### Scenario: Equal scores
- **WHEN** two artists have the same score for an artist
- **THEN** the one that shares more listeners comes first, and when that is equal too, the one whose MBID sorts first
