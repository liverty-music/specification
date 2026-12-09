# Spec Delta

## ADDED Requirements

### Requirement: The hosted login survives the loss of one instance

In production the sign-in service and its login screens SHALL each run at least 2 instances, placed on different nodes whenever the cluster has more than one node, and a planned disruption SHALL leave at least 1 instance of each serving.

#### Scenario: One node is lost during sign-in

- **WHEN** the node running one instance of the sign-in service stops while fans are signing in
- **THEN** sign-ins started afterwards complete on the other instance

#### Scenario: A node is drained

- **WHEN** a node holding a sign-in service instance is drained
- **THEN** the drain waits until another instance is ready, and the login screen keeps loading throughout

### Requirement: An admin is alerted when a sign-in cannot complete

An admin SHALL be alerted in the alert chat when the login page cannot be reached from outside, and when an automated sign-in check cannot obtain a token from the sign-in service, whether or not the service's own health checks report it healthy.

#### Scenario: Login page unreachable

- **WHEN** the login page fails external checks from 2 or more regions for 5 minutes
- **THEN** an admin is alerted

#### Scenario: Sign-in hangs while healthy

- **WHEN** the automated sign-in check fails or takes longer than 10 seconds on 3 consecutive runs, while the sign-in service's health checks still pass
- **THEN** an admin is alerted
