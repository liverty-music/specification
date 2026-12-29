# Spec Delta

## Purpose

How many calls of guests one instance of the fan API answers with the CPU, memory and database connections it has in production, and what happens to more. A guest is a person using the app without a sign-in. The numbers come from the traffic expected at the public launch: 10,000 guests in 10 minutes, about 17 first visits a second with about 12 calls each, so 200 calls a second, shared by the 4 instances the fan API may grow to.

## ADDED Requirements

### Requirement: One instance answers 50 guest calls a second

One instance of the fan API SHALL answer 50 guest calls a second, in the mix of a first visit that follows 5 artists (`ArtistService.ListTop` 1, `ArtistService.ListSimilar` 5, `ConcertService.ListByArtist` 5, `ConcertService.ListByArtists` 1), with fewer than 1% failing and 95% answered within 1 second.

#### Scenario: Share of the launch traffic

- **WHEN** guests at different addresses send one instance 50 calls a second in that mix for 60 seconds
- **THEN** fewer than 1% of the calls fail and 95% are answered within 1 second

### Requirement: An overloaded instance recovers by itself

While an instance receives more calls than it can answer, it SHALL stay ready and keep answering calls. It SHALL need no restart afterwards.

#### Scenario: Three times the load

- **WHEN** one instance receives 150 guest calls a second for 60 seconds and then 50 a second again
- **THEN** it stays ready throughout and is not restarted
- **AND** from 10 seconds after the load falls, fewer than 1% of the calls fail and 95% are answered within 1 second
