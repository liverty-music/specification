# Spec Delta

## Purpose

The load test of production: it sends the calls of guests and the first visits expected at the public launch, to learn whether production still answers them, together with everything a request passes on the way: the load balancer, the database and its connections. A guest is a person using the app without a sign-in.

## ADDED Requirements

### Requirement: A load test of production stops while production is failing

A load test of production SHALL stop sending once more than 10% of the requests of one kind it has sent have failed, so that it does not keep production failing for its whole duration. A kind is guest calls or first visits. The load test SHALL NOT judge this before 30 seconds of its load have passed.

#### Scenario: Production fails during a run

- **WHEN** production starts to fail every call during a load test
- **THEN** the load test stops before its duration ends and reports that it failed

#### Scenario: One early failure

- **WHEN** only the first call of a load test fails
- **THEN** the load test goes on to the end of its duration
