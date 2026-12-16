# Spec Delta

## Purpose

Gives up an attempt that sent nothing, so the key can be claimed again.

## ADDED Requirements

### Requirement: Release removes an unsent attempt once
Release SHALL take a key and the send start time the caller read. It SHALL remove the delivery only when it is not Sent and its send start time is still the one read, and SHALL fail with FailedPrecondition otherwise.

#### Scenario: Unsent attempt released
- **WHEN** Release runs with the stored send start time of a delivery that is not Sent
- **THEN** no delivery has the key

#### Scenario: Claimed by another since
- **WHEN** the stored send start time is no longer the one the caller read
- **THEN** Release fails with FailedPrecondition and nothing changes

#### Scenario: Sent delivery kept
- **WHEN** Release runs on a Sent delivery
- **THEN** Release fails with FailedPrecondition and nothing changes
