# components/usecase/ticket-sale/set-verification-requirement Specification

## Purpose
TicketSaleUseCase.SetVerificationRequirement lets an Organizer change whether fans taking part in one of its TicketSales must hold an Active IdentityVerification.

## Requirements

### Requirement: Only the Series' Organizer changes the requirement

SetVerificationRequirement SHALL read the sale with TicketSale.Get and its Series with Series.GetAuthored, and SHALL fail with PermissionDenied when the calling Organizer does not own that Series.

#### Scenario: Another Organizer's sale
- **WHEN** an Organizer changes the requirement of a sale on a Series owned by a different Organizer
- **THEN** SetVerificationRequirement fails with PermissionDenied and nothing changes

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
