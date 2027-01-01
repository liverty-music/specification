# components/infrastructure/fan/api/server/load-capacity Specification

## Purpose

The load test of production: it sends the calls of guests and the first visits expected at the public launch, to learn whether production still answers them, together with everything a request passes on the way: the load balancer, the database and its connections. A guest is a person using the app without a sign-in.

## Requirements

### Requirement: A load test of production stops while production is failing

A load test of production SHALL stop sending once more than 10% of the requests of one kind it has sent have failed, so that it does not keep production failing for its whole duration. A kind is guest calls or first visits. The load test SHALL NOT judge this before 30 seconds of its load have passed.

#### Scenario: Production fails during a run

- **WHEN** production starts to fail every call during a load test
- **THEN** the load test stops before its duration ends and reports that it failed

#### Scenario: One early failure

- **WHEN** only the first call of a load test fails
- **THEN** the load test goes on to the end of its duration

### Requirement: A load test of production sends the load it was asked for

A load test of production SHALL start every guest call and first visit on time while requests get no answer, so that a run says what production did under the load asked for.

#### Scenario: Production stops answering

- **WHEN** a file of a first visit is never answered during a load test
- **THEN** the load test still starts every first visit on time

### Requirement: A load test of production asks about artists beyond the top list
A load test of production SHALL ask for the concerts of the top artists and of the artists their similar lists name, so that what the fan API reuses between calls does not let a run pass a load the launch traffic would not. It SHALL ask for the similar lists of the top artists only, so that a run registers no artist a guest opening a top artist would not.

#### Scenario: The artists a run asks about
- **WHEN** a load test of production runs
- **THEN** it asks for concerts of artists beyond the top list
- **AND** it asks for the similar lists of top artists only

### Requirement: A load test of production runs every night
A load test of production SHALL start every night at 04:05 in Japan. A night whose run does not pass, or starts no run, SHALL be reported as the Issue "Nightly load test failing" of cloud-provisioning, and a passing night SHALL close that Issue.

#### Scenario: The night's run starts
- **WHEN** it is 04:05 in Japan
- **THEN** a load test of production starts with the nightly amounts

#### Scenario: A night's run does not pass
- **WHEN** the night's run fails
- **THEN** the Issue is opened, or commented on when it is open

#### Scenario: A night without a run
- **WHEN** no run of the night started in the last 24 hours
- **THEN** the Issue is opened, or commented on when it is open
