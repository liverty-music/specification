## REMOVED Requirements

### Requirement: Change the requirement at any time
**Reason**: A requirement added after a fan took part left a winner without an IdentityVerification waiting for a Ticket that could not be issued.
**Migration**: The requirement is chosen before the sale opens; see "Change the requirement until the sale opens".

## ADDED Requirements

### Requirement: Change the requirement until the sale opens

SetVerificationRequirement SHALL set the sale's verification requirement with TicketSale.SetVerificationRequirement and return the updated sale, for a Lottery and a FirstCome sale alike. It SHALL fail with InvalidArgument when no sale is given, with NotFound when the sale does not exist, and with FailedPrecondition, changing nothing, from the sale's start time on.

#### Scenario: Requirement set before the opening
- **WHEN** an Organizer sets JPKI-only on a sale that opens tomorrow
- **THEN** the sale requires JPKI-only

#### Scenario: Open sale
- **WHEN** an Organizer sets JPKI-only on a sale whose start time was a minute ago
- **THEN** SetVerificationRequirement fails with FailedPrecondition and the requirement is unchanged

#### Scenario: Unknown sale
- **WHEN** the sale does not exist
- **THEN** SetVerificationRequirement fails with NotFound
