# Spec Delta

## Purpose

Takes over an attempt that was never recorded as sent.

## ADDED Requirements

### Requirement: Reclaim moves the send start time once
Reclaim SHALL take a key, the send start time the caller read and a new time. It SHALL set the new send start time only when the delivery is not Sent and its send start time is still the one read, and SHALL fail with FailedPrecondition otherwise.

#### Scenario: Old attempt taken over
- **WHEN** Reclaim runs with the stored send start time of a delivery that is not Sent
- **THEN** the send start time becomes the new time

#### Scenario: Taken over by another
- **WHEN** the stored send start time is no longer the one the caller read
- **THEN** Reclaim fails with FailedPrecondition and nothing changes

#### Scenario: Sent delivery not reclaimed
- **WHEN** Reclaim runs on a Sent delivery with its stored send start time
- **THEN** Reclaim fails with FailedPrecondition and nothing changes
