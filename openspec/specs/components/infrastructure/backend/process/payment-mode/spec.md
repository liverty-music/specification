# components/infrastructure/backend/process/payment-mode Specification

## Purpose

Keeps a backend process from charging in the wrong payment mode, or with more power over the payment account than it needs: a process that holds a payment-provider key checks the key before it serves.

## Requirements

### Requirement: In live mode a backend process starts only with a restricted payment key

A backend process whose environment declares live mode SHALL start only when its payment-provider key is a restricted key, one whose permissions are chosen one by one. With an unrestricted key it SHALL exit before it serves or consumes anything, with a failure that names the setting and says that a restricted key is required; the key value SHALL NOT appear in that message. In test mode both kinds SHALL be accepted.

#### Scenario: Unrestricted live key

- **WHEN** a backend process starts in an environment that declares live mode and its payment key is an unrestricted live key
- **THEN** the process exits with a failure that names the key's setting and asks for a restricted key, and it serves nothing

#### Scenario: Restricted live key

- **WHEN** a backend process starts in an environment that declares live mode and its payment key is a restricted live key
- **THEN** the process starts

#### Scenario: Unrestricted test key

- **WHEN** a backend process starts in an environment that declares test mode and its payment key is an unrestricted test key
- **THEN** the process starts
