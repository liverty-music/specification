# components/usecase/user/list-deletion-blockers Specification

## Purpose
Tells a fan or an admin what currently stops a User from being deleted, so the withdrawal and admin screens can show it before anyone commits, and UserUseCase.Delete applies the same rule.

```mermaid
sequenceDiagram
autonumber
participant UC as UserUseCase.ListDeletionBlockers
participant User
participant Ticket
participant Event
participant ResaleListing
participant LotteryEntry
participant ResaleEntry
participant Checkout
participant Order
UC->>User: Get
break unknown User
  Note over UC: NotFound
end
UC->>Ticket: ListByUser
loop each Issued Ticket
  UC->>Event: Get "upcoming ticket when today or later"
end
UC->>ResaleListing: ListByUser
loop each Listed ResaleListing
  UC->>Event: Get "listed resale before its close time"
end
UC->>LotteryEntry: ListByUser "Entered is a pending lottery entry"
UC->>ResaleEntry: ListByUser "Entered is a pending resale entry"
UC->>Checkout: ListByUser "Committed or unexpired Held"
loop each Won LotteryEntry
  UC->>Order: GetByLotteryEntryID "payment in progress when Pending"
end
loop each Won ResaleEntry
  UC->>Order: Get "payment in progress when Pending"
end
Note over UC: one blocker per kind with its count, a failed read returns its own code
```

## Requirements

### Requirement: Kinds of blocker

ListDeletionBlockers SHALL load the User through User.Get, failing with NotFound for an unknown User, and SHALL return one blocker for each kind below that the User has, with how many of that kind:

- **Upcoming ticket**: an Issued Ticket (Ticket.ListByUser) whose Event's local date (Event.Get) is on or after the current date at the Event's Venue (entity/venue "Current date at a venue").
- **Listed resale**: an open ResaleListing (ResaleListing.ListByUser): in status Listed and before its close time, read from its Event (Event.Get).
- **Pending lottery entry**: a LotteryEntry in state Entered (LotteryEntry.ListByUser).
- **Pending resale entry**: a ResaleEntry in state Entered (ResaleEntry.ListByUser).
- **Payment in progress**: a Checkout that is Committed, or Held with its hold expiry not yet passed (Checkout.ListByUser), or a LotteryEntry or ResaleEntry in state Won whose Order is Pending (Order.GetByLotteryEntryID for a LotteryEntry, Order.Get for a ResaleEntry), whose tickets are still being charged.

It SHALL return an empty list when the User has none. A Voided Ticket, an Issued Ticket for an Event whose local date has passed, an Order by itself in any status, a ResaleListing in any other status or expired (Listed at or after its close time), a Won LotteryEntry or ResaleEntry whose Order is not Pending, a Lost LotteryEntry or ResaleEntry, a Held Checkout whose hold expiry has passed and a Completed, Expired or Released Checkout SHALL NOT block. A failure of any read SHALL be returned with its own code.

#### Scenario: Ticket for a concert next week

- **WHEN** the User holds two Issued Tickets for an Event a week from today
- **THEN** ListDeletionBlockers returns one Upcoming ticket blocker with count 2

#### Scenario: Ticket for today's concert

- **WHEN** the User holds an Issued Ticket for an Event whose local date is the current date at its Venue
- **THEN** ListDeletionBlockers returns an Upcoming ticket blocker

#### Scenario: Ticket for a past concert

- **WHEN** the User's only Ticket is Issued for an Event whose local date was yesterday, and its Order is Paid
- **THEN** ListDeletionBlockers returns an empty list

#### Scenario: Listed resale

- **WHEN** the User has a ResaleListing in status Listed
- **THEN** ListDeletionBlockers returns a Listed resale blocker with count 1

#### Scenario: Expired listing

- **WHEN** the User's only ResaleListing is Listed and its close time passed an hour ago, unsold
- **THEN** ListDeletionBlockers returns an empty list

#### Scenario: Entry awaiting its draw

- **WHEN** the User has a LotteryEntry in state Entered
- **THEN** ListDeletionBlockers returns a Pending lottery entry blocker with count 1

#### Scenario: Card authorized, not yet charged

- **WHEN** the User has a Committed Checkout
- **THEN** ListDeletionBlockers returns a Payment in progress blocker with count 1

#### Scenario: Win being charged

- **WHEN** the User has a LotteryEntry in state Won whose Order is Pending
- **THEN** ListDeletionBlockers returns a Payment in progress blocker with count 1

#### Scenario: Win already issued

- **WHEN** the User's only LotteryEntry is Won and its Order is Paid, and its Ticket is for an Event whose local date has passed
- **THEN** ListDeletionBlockers returns an empty list

#### Scenario: Lapsed hold

- **WHEN** the User's only Checkout is Held and its hold expiry passed 10 minutes ago
- **THEN** ListDeletionBlockers returns an empty list

#### Scenario: Finished entries and withdrawn listings

- **WHEN** the User has only a Lost LotteryEntry and a Withdrawn ResaleListing
- **THEN** ListDeletionBlockers returns an empty list

#### Scenario: Unknown user

- **WHEN** no User has the given id
- **THEN** ListDeletionBlockers fails with NotFound

#### Scenario: Resold listing awaiting its refund

- **WHEN** the User's only ResaleListing is Sold and has no refund time
- **THEN** ListDeletionBlockers returns an empty list

#### Scenario: Resale entry awaiting its draw

- **WHEN** the User has a ResaleEntry in state Entered
- **THEN** ListDeletionBlockers returns a Pending resale entry blocker with count 1

#### Scenario: Resale win being charged

- **WHEN** the User has a ResaleEntry in state Won whose Order is Pending
- **THEN** ListDeletionBlockers returns a Payment in progress blocker with count 1
