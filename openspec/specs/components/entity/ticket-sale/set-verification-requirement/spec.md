# components/entity/ticket-sale/set-verification-requirement Specification

## Purpose
Sets the verification requirement of one TicketSale and returns the updated sale.

## Requirements

### Requirement: Set the requirement

SetVerificationRequirement SHALL set the sale's verification requirement, leave its other attributes and its events unchanged and return the updated sale. It SHALL fail with InvalidArgument when no sale id is given, with NotFound when no sale has the id, and with FailedPrecondition, changing nothing, from the sale's start time on.

#### Scenario: Requirement changed
- **WHEN** the requirement None of a sale that has not opened is updated to JPKI-only
- **THEN** the returned sale requires JPKI-only and its window and events are unchanged

#### Scenario: Sale opened
- **WHEN** the requirement is updated a minute after the sale's start time
- **THEN** SetVerificationRequirement fails with FailedPrecondition and the requirement is unchanged

#### Scenario: Unknown id
- **WHEN** no sale has the id
- **THEN** SetVerificationRequirement fails with NotFound
