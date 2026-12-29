# components/entity/settlement/give-up-disputed-share Specification

## Purpose
Lowers a Held Settlement's splits by the Organizer's share of a partial Dispute that was lost or accepted before the payout, and records the Dispute settled with it.

## Requirements

### Requirement: Share given up once, with the dispute settled

GiveUpDisputedShare SHALL take a Held Settlement and a Lost or Accepted partial Dispute of its Order, lower its splits by the Organizer's share of the Dispute (spread over the splits in proportion to their amounts, each rounded down), and record the Dispute's settle time, all together or not at all. When nothing would be left to pay out, the Settlement SHALL become Reversed instead. When the Dispute already has a settle time it SHALL change nothing.

#### Scenario: Half of an order lost before the payout
- **WHEN** GiveUpDisputedShare is called for a Held Settlement with a split of 9500 yen and a Lost partial Dispute of 5000 yen on an Order of 10000 yen
- **THEN** the split is 4750 yen and the Dispute has its settle time

### Requirement: GiveUpDisputedShare refuses what it cannot settle as a share

GiveUpDisputedShare SHALL fail with FailedPrecondition, changing nothing, when the given Settlement is not Held, the given Dispute of its Order is not Lost or Accepted, or the Dispute now covers all the fan can claim (the Order's other partial Disputes settled meanwhile), which the caller then settles as the whole Order's, and with NotFound when either the Settlement or the Dispute does not exist.

#### Scenario: Dispute grown to the whole claim
- **WHEN** GiveUpDisputedShare is called for a Lost 5000 yen Dispute of a 10000 yen Order whose other partial Dispute of 5000 yen was settled before
- **THEN** it fails with FailedPrecondition and nothing changes

#### Scenario: Settlement claimed meanwhile
- **WHEN** the Settlement is Releasing
- **THEN** GiveUpDisputedShare fails with FailedPrecondition and nothing changes
