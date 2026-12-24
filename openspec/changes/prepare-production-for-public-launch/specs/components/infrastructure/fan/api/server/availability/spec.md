# Spec Delta

## Purpose

How the fan API stays reachable for fans: how many instances serve it, how it grows under load, and when an admin is told that fans cannot use it.

## ADDED Requirements

### Requirement: The fan API survives the loss of one instance

In production the fan API SHALL run at least 2 instances, placed on different nodes whenever the cluster has more than one node, and a planned disruption (a node drain, an upgrade, a move between node types) SHALL leave at least 1 instance serving.

#### Scenario: One node is lost

- **WHEN** the node running one fan API instance stops
- **THEN** the other instance keeps answering fan calls, and a replacement instance starts on another node

#### Scenario: A node is drained

- **WHEN** a node holding a fan API instance is drained for an upgrade
- **THEN** the drain waits until another instance is ready, and fan calls keep succeeding throughout

### Requirement: The fan API scales out under load within the database's connection budget

The fan API SHALL add instances while the average CPU use of its instances stays above 70% of their request, up to 4 instances, and SHALL return to 2 when the load ends. The ceiling of 4 SHALL fit the database's connection limit together with every other workload at its pool ceiling.

#### Scenario: Sustained load

- **WHEN** the fan API's instances average above 70% CPU for 3 minutes
- **THEN** another instance starts, until 4 instances run

#### Scenario: Load ends

- **WHEN** the load falls and stays below the target for 10 minutes
- **THEN** the fan API scales back to 2 instances

### Requirement: An admin is alerted when fans cannot use the fan API

An admin SHALL be alerted in the alert chat when the fan API cannot be reached from outside, when its responses fail or slow down, or when it runs fewer ready instances than it asks for.

#### Scenario: Unreachable from outside

- **WHEN** the fan API's public address fails external checks from 2 or more regions for 5 minutes
- **THEN** an admin is alerted

#### Scenario: Server errors rise

- **WHEN** more than 5% of the fan API's requests at the load balancer end in a 5xx response over 5 minutes, with at least 20 requests in that time
- **THEN** an admin is alerted

#### Scenario: Responses slow down

- **WHEN** the 95th percentile of the fan API's response time at the load balancer is above 3 seconds over 10 minutes, with at least 20 calls in that time, not counting health checks, CORS preflights and the calls that wait for an external API (`ArtistService/Search`, `ArtistService/ListSimilar`)
- **THEN** an admin is alerted

#### Scenario: Below its instance count

- **WHEN** the fan API has fewer ready instances than it asks for during 10 minutes
- **THEN** an admin is alerted
