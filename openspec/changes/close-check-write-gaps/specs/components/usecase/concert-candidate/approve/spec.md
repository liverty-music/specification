## ADDED Requirements

### Requirement: One decision per ConcertCandidate

Everything Approve stores for a ConcertCandidate, its removal included, SHALL be stored together or not at all, except the Venue. Approve and Reject of the same ConcertCandidate SHALL run one after the other, so the later one finds it gone and changes nothing. An Event that an Organizer took over meanwhile SHALL keep its listed venue name and times.

#### Scenario: Approved and rejected at once
- **WHEN** one admin approves a ConcertCandidate while another rejects it
- **THEN** either the concert is published and no RejectedConcert is recorded, or the RejectedConcert is recorded and no concert is published

#### Scenario: Discovery refreshes the ConcertCandidate meanwhile
- **WHEN** discovery stores new details of a ConcertCandidate while an admin approves it
- **THEN** the details that were approved are published, and the new details are not removed unseen
