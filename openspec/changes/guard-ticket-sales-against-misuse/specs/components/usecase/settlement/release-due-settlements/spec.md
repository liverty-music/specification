## ADDED Requirements

### Requirement: Nothing is paid out to a deactivated Organizer

ReleaseDueSettlements SHALL withhold a Held Settlement, without failing it, while the Organizer it pays is deactivated, read with Organizer.Get on every run. A Settlement that was claimed before the deactivation is still paid out.

#### Scenario: Deactivated after the concert

- **WHEN** the concert was 8 days ago, the payout account is Active and the Organizer was deactivated yesterday
- **THEN** the Settlement is not claimed, stays Held and no error is raised for it
