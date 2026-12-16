# Spec Delta

## Purpose

Gives up an attempt that sent nothing, so the key can be claimed again.

## ADDED Requirements

### Requirement: Release removes an unsent delivery
Release SHALL take a key and remove its delivery when it is not Sent. It SHALL succeed when no delivery has the key, and SHALL fail with FailedPrecondition and change nothing when the delivery is Sent.

#### Scenario: Unsent delivery released
- **WHEN** Release runs for a delivery that is not Sent
- **THEN** no delivery has the key

#### Scenario: Released again
- **WHEN** Release runs for a key with no delivery
- **THEN** it succeeds

#### Scenario: Sent delivery kept
- **WHEN** Release runs for a Sent delivery
- **THEN** Release fails with FailedPrecondition and nothing changes
