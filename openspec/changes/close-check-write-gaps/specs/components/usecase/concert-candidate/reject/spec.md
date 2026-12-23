## ADDED Requirements

### Requirement: The record and the removal take effect together

Reject SHALL record the RejectedConcert and remove the ConcertCandidate together or not at all, and one after the other with Approve and with another Reject of the same ConcertCandidate.

#### Scenario: Reject pressed twice
- **WHEN** two Rejects of the same ConcertCandidate run at the same moment
- **THEN** one RejectedConcert is recorded and both succeed

#### Scenario: Removal fails
- **WHEN** ConcertCandidate.Delete fails with Unavailable
- **THEN** Reject fails with Unavailable and no RejectedConcert is recorded
