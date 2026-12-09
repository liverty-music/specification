# Spec Delta

## Purpose

Keeps a backend process from charging in the wrong payment mode: a process that holds a payment-provider key checks, before it serves, that the key's mode matches the mode its environment declares.

## ADDED Requirements

### Requirement: A backend process starts only with a payment key of its environment's mode

Every deployed environment SHALL declare its payment mode, test or live, and every backend process that holds a payment-provider key SHALL compare each key's mode with it before it serves or consumes anything. A key of the other mode, or a missing declaration outside local development, SHALL stop the process with a failure that names the setting and the two modes, and the key value SHALL NOT appear in that message.

#### Scenario: Test key where live is declared

- **WHEN** a backend process starts in an environment that declares live mode and its payment key is a test-mode key
- **THEN** the process exits with a failure that names the key's setting, the declared mode live and the key's mode test, and it serves nothing

#### Scenario: Live key where test is declared

- **WHEN** a backend process starts in an environment that declares test mode and its payment key is a live-mode key
- **THEN** the process exits with a failure that names the key's setting and both modes

#### Scenario: Matching key

- **WHEN** a backend process starts and every payment key it holds has the declared mode
- **THEN** the process starts as before

#### Scenario: No declared mode

- **WHEN** a backend process outside local development holds a payment key and its environment declares no payment mode
- **THEN** the process exits with a failure that names the missing setting
