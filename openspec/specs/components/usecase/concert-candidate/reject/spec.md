# Reject

## Purpose

Reject lets an admin drop a ConcertCandidate with a reason and record it in the RejectedConcert. Discovery then leaves out the same listing, so it is not held for review again; a corrected listing (another venue name, start time or date) is handled like any new discovery.

## Requirements

### Requirement: Reject logs and drops

Reject SHALL record the ConcertCandidate in the RejectedConcert (RejectedConcert.Append) with its details as discovered, its resolved place id and time zone, the Artist's current name, the reason and the reviewing admin's identity when known, and then remove it (ConcertCandidate.Delete). When the Artist cannot be read, Reject SHALL fail and change nothing.

#### Scenario: Reject with a reason
- **WHEN** an admin rejects a ConcertCandidate with reason "wrong artist"
- **THEN** a RejectedConcert entry with that reason exists and the ConcertCandidate is gone

### Requirement: Reject is idempotent

When the ConcertCandidate does not exist, Reject SHALL succeed and write no log entry.

#### Scenario: Already rejected
- **WHEN** an admin rejects a ConcertCandidate that is already gone
- **THEN** Reject succeeds and the log is unchanged

### Requirement: The record and the removal take effect together

Reject SHALL record the RejectedConcert and remove the ConcertCandidate together or not at all, and one after the other with Approve and with another Reject of the same ConcertCandidate.

#### Scenario: Reject pressed twice
- **WHEN** two Rejects of the same ConcertCandidate run at the same moment
- **THEN** one RejectedConcert is recorded and both succeed

#### Scenario: Removal fails
- **WHEN** ConcertCandidate.Delete fails with Unavailable
- **THEN** Reject fails with Unavailable and no RejectedConcert is recorded
