# components/entity/dispute/submit-evidence Specification

## Purpose
Hands the platform's evidence for an Open Dispute to the payment provider for the card issuer to rule on, and records the Dispute Contested.

## Requirements

### Requirement: SubmitEvidence takes the purchase, tickets, terms and refunds

SubmitEvidence SHALL take an Open Dispute and its evidence: the Order's purchase (pay time, amount, ticket count, the Event's name, local date and Venue), the account the Tickets are bound to and its email address when the account still exists, each Ticket with its issue time and, when admitted, its admit time and Scanner, the refund terms, and every refund already made from the Order's payment (the Order's own refund and each resale refund) with its amount and time.

#### Scenario: Evidence submitted
- **WHEN** SubmitEvidence is called for an Open Dispute with the purchase, the account, two Tickets of which one was admitted, the refund terms and no refund
- **THEN** the evidence is submitted and the Dispute is Contested

### Requirement: Evidence submitted once

SubmitEvidence SHALL submit the given Dispute's evidence to the payment provider as final, within the provider's limit of 150000 characters for all text, and record the Dispute Contested. When the Dispute is already Contested, or the payment provider reports evidence already submitted for it, SubmitEvidence SHALL record it Contested without submitting again.

#### Scenario: Submitted before a lost response
- **WHEN** SubmitEvidence is called again after the payment provider took the evidence but the Dispute was not recorded
- **THEN** the Dispute is Contested and nothing is submitted again

### Requirement: SubmitEvidence refuses a dispute that no longer takes evidence

Which Dispute takes evidence SHALL follow the Dispute rule "Takes evidence only while Open": SubmitEvidence SHALL fail with FailedPrecondition, recording nothing, when the given Dispute is Accepted, Won or Lost, when the payment provider reports the dispute closed or escalated, or when it refuses evidence because the dispute cannot be contested; the caller tells these apart by syncing the Dispute (Dispute.Sync), which shows a closure or an escalation.

#### Scenario: Dispute that cannot be contested
- **WHEN** the payment provider refuses evidence because the dispute cannot be contested
- **THEN** SubmitEvidence fails with FailedPrecondition and the Dispute stays Open

#### Scenario: Closed at the payment provider
- **WHEN** the payment provider reports the dispute already closed
- **THEN** SubmitEvidence fails with FailedPrecondition and nothing is recorded

### Requirement: SubmitEvidence fails for an unknown dispute or an unreachable provider

SubmitEvidence SHALL fail with NotFound when no Dispute has the id, and with Unavailable, recording nothing, when the payment provider cannot be reached.

#### Scenario: Payment provider unreachable
- **WHEN** the payment provider cannot be reached
- **THEN** SubmitEvidence fails with Unavailable and the Dispute stays Open

### Requirement: The evidence names the User by full name

The account in the evidence SHALL carry the User's email address and, when the User has one, the full name. It SHALL NOT carry the display name.

#### Scenario: User with both names
- **WHEN** SubmitEvidence is called with the account of a User whose full name is 山田 花子 and whose display name is `りん`
- **THEN** the submitted evidence names 山田 花子 and does not contain `りん`

#### Scenario: User without a full name
- **WHEN** the account's User has no full name
- **THEN** the evidence is submitted with the email address and no name
