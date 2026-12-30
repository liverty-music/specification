# Spec Delta

## Purpose

How many calls of guests the fan API answers in production, together with everything a call passes on the way: the load balancer, the database and its connections. A guest is a person using the app without a sign-in. The numbers come from the traffic expected at the public launch: 10,000 guests in 10 minutes, about 17 first visits a second with about 12 calls each, so 200 calls a second, shared by the 4 instances the fan API may grow to.

## ADDED Requirements

### Requirement: Production answers 50 guest calls a second per instance

For each instance it runs, the fan API SHALL answer 50 guest calls a second in production, in the mix of a first visit that follows 5 artists (`ArtistService.ListTop` 1, `ArtistService.ListSimilar` 5, `ConcertService.ListByArtist` 5, `ConcertService.ListByArtists` 1), with fewer than 1% failing and 95% answered within 1 second.

#### Scenario: Share of the launch traffic

- **WHEN** guests at different client addresses send production 50 calls a second per running instance in that mix for 10 minutes
- **THEN** fewer than 1% of the calls fail and 95% are answered within 1 second

### Requirement: A load test of production stops while production is failing

A load test of production SHALL stop sending once more than 10% of the requests of one kind it has sent have failed, so that it does not keep production failing for its whole duration. A kind is guest calls or first visits. The load test SHALL NOT judge this before 30 seconds of its load have passed.

#### Scenario: Production fails during a run

- **WHEN** production starts to fail every call during a load test
- **THEN** the load test stops before its duration ends and reports that it failed

#### Scenario: One early failure

- **WHEN** only the first call of a load test fails
- **THEN** the load test goes on to the end of its duration
