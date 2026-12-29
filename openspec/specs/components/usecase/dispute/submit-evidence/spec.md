# components/usecase/dispute/submit-evidence Specification

## Purpose
DisputeUseCase.SubmitEvidence answers a contested Dispute at the time Respond chose: it checks the answer against the current state and submits the evidence, gives an admin until 48 hours before the deadline when the answer is a review, or accepts the Dispute when the answer changed or the dispute cannot be contested.

```mermaid
sequenceDiagram
autonumber
participant UC as DisputeUseCase.SubmitEvidence
participant Dispute
participant Order
participant Event
participant Admission
participant Ticket
participant ResaleListing
participant User
participant Venue
UC->>Dispute: Sync
break no longer Open
  Note over UC: nothing more
end
UC->>Order: Get
UC->>Order: GetEventID
UC->>Event: Get
UC->>Order: GetProviderRefund
UC->>Admission: CountByEvent
opt reason Fraud
  UC->>Order: IsCardholderAuthenticated
end
alt answer is now accept
  UC->>UC: as Respond's accept
else review, earlier than 48 hours before the due time
  Note over UC: page an admin, schedule again
else contest
  UC->>Ticket: ListByOrder
  loop each admitted Ticket
    UC->>Admission: GetByTicket
  end
  UC->>ResaleListing: ListByOrder
  UC->>User: Get
  UC->>Venue: Get
  UC->>Dispute: SubmitEvidence
  opt FailedPrecondition
    UC->>Dispute: Sync
    Note over UC: closed: stop; escalated: start the answer of the escalation; still Open: cannot be contested, accept
  end
end
```

## Requirements

### Requirement: The answer is checked again

SubmitEvidence SHALL sync the Dispute with Dispute.Sync and do nothing when it is no longer Open. It SHALL then decide again as Respond does, from the Order (Order.Get), its Event (Order.GetEventID, Event.Get), Order.GetProviderRefund, Admission.CountByEvent and, for the reason Fraud, Order.IsCardholderAuthenticated, read at this time. When the answer is now to accept, it SHALL accept as Respond does.

#### Scenario: Event cancelled after the dispute opened
- **WHEN** SubmitEvidence runs for an Open NotReceived Dispute whose Paid Order's Event became CANCELLED after the dispute opened
- **THEN** the Dispute is Accepted and DisputeUseCase.Settle runs for it

#### Scenario: Already closed
- **WHEN** SubmitEvidence runs for a Dispute the payment provider reports won
- **THEN** the Dispute is Won and nothing is submitted

#### Scenario: Admin already answered
- **WHEN** SubmitEvidence runs for a Duplicate Dispute an admin already accepted with the payment provider
- **THEN** nothing is submitted

### Requirement: A review waits for the admin until 48 hours before the due time

When the answer SubmitEvidence decides again is to review and it is earlier than 48 hours before the evidence due time, it SHALL page an admin and schedule itself again for that time, so the admin has until then to answer; at that time a review is contested.

#### Scenario: Nobody entered the concert
- **WHEN** SubmitEvidence runs 24 hours after the Event's start for an Open NotReceived Dispute due in 10 days, and no Ticket of the Event was admitted
- **THEN** an admin is paged and SubmitEvidence is scheduled again for 48 hours before the evidence due time

### Requirement: Evidence gathered and submitted

To contest, SubmitEvidence SHALL gather the Order's Tickets with Ticket.ListByOrder, the Admission of each admitted Ticket with Admission.GetByTicket, the resale refunds from the Order's payment with ResaleListing.ListByOrder, the account with User.Get and the Event's Venue with Venue.Get, and submit them with the purchase, the refund terms and the Order's own refund through Dispute.SubmitEvidence.

#### Scenario: Attended concert
- **WHEN** SubmitEvidence runs after the Event for an Open NotReceived Dispute whose two Tickets were admitted
- **THEN** the evidence with both Admissions is submitted and the Dispute is Contested

#### Scenario: One ticket resold
- **WHEN** SubmitEvidence runs for an Order one of whose two Tickets was resold and its user refunded
- **THEN** the evidence includes that resale refund with its amount and time

### Requirement: Evidence for a deleted account is submitted without it

When the account no longer exists (User.Get fails with NotFound, as after the fan deleted it), the evidence SHALL be submitted without it.

#### Scenario: Account deleted
- **WHEN** SubmitEvidence runs for an Order whose fan deleted their account after the concert
- **THEN** the evidence is submitted without the account

### Requirement: A refused evidence submission is resolved from the synced Dispute

When Dispute.SubmitEvidence fails with FailedPrecondition, SubmitEvidence SHALL sync the Dispute: when it is closed, it SHALL stop; when it is an escalation (the sync stored it, or it is stored as a chargeback although SubmitEvidence read an inquiry), SubmitEvidence SHALL start the answer of the escalation as Respond does, because the Respond of the escalation's own notice then finds it already stored and answers nothing.

#### Scenario: Escalated while the evidence was submitted
- **WHEN** Dispute.SubmitEvidence fails with FailedPrecondition and the synced Dispute is a chargeback that this sync recorded as the escalation of the inquiry
- **THEN** the answer of the escalation starts and SubmitEvidence ends

### Requirement: A dispute that cannot be contested is accepted

When Dispute.SubmitEvidence fails with FailedPrecondition and the synced Dispute is still Open, the dispute cannot be contested and SubmitEvidence SHALL accept it as Respond does.

#### Scenario: Dispute that cannot be contested
- **WHEN** Dispute.SubmitEvidence fails with FailedPrecondition and the synced Dispute is still Open
- **THEN** the Dispute is Accepted and DisputeUseCase.Settle runs for it

### Requirement: An unavailable provider is retried up to the evidence due time

A call of SubmitEvidence that fails with Unavailable or ResourceExhausted SHALL be retried until 1 hour before the evidence due time, or for 1 hour when that is sooner; after that, or on any other failure, SubmitEvidence SHALL end with the error and the Dispute stays Open.

#### Scenario: Payment provider down until the deadline
- **WHEN** Dispute.SubmitEvidence fails with Unavailable until 1 hour before the evidence due time
- **THEN** SubmitEvidence ends with Unavailable and the Dispute stays Open
