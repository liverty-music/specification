# components/entity/lottery-entry/create Specification

## Purpose
LotteryEntry.Create stores a fan's new Entered entry with its card authorization and referral code: at most one per account, sale and event, and only before the sale's end time.

## Requirements

### Requirement: One entry per account, sale and event, before the end time

Create's checking and storing SHALL be one indivisible step with every other creation of an Order by the same user, so two concurrent calls for the same user, sale and event, or for the same card authorization, store one entry, the user never holds more than the event allows, and no entry is stored after the end time.

#### Scenario: Double tap
- **WHEN** Create is called twice at the same time for the same user, sale and event
- **THEN** one entry is stored and the other call fails with AlreadyExists

### Requirement: Create stores an entry with its Pending Order

Create SHALL take a Lottery TicketSale, a TicketStock of an event the sale names, a user, a ticket count, a card authorization and an optional ReferralCode, store a new Entered entry together with its Pending Order for the TicketStock, the user, the count, the card authorization and the ReferralCode, and return them.

#### Scenario: Entry stored
- **WHEN** Create is called for a user with no entry for the sale for the event, 2 tickets, a card authorization and the code `member-a`
- **THEN** an Entered entry and its Pending Order for 2 tickets with that card authorization and the code `member-a` are stored and returned

#### Scenario: Another date of a tour presale
- **WHEN** the user has an entry in a sale for one event and enters the same sale for another event it names
- **THEN** a second entry and its Pending Order are stored

### Requirement: Create refuses an entry the fan may not make

Create SHALL fail, storing nothing, when the entry is not one the fan may make (LotteryEntry, "An entry the fan may make"), judged with the tickets the user holds for the event as Order.GetHeldForEvent counts them, with that rule's error: AlreadyExists when the user already has an entry for the sale for the TicketStock's event, of any TicketStock of that event, and FailedPrecondition when the application does not fit the stock's event for the user.

#### Scenario: Second entry
- **WHEN** the user already has an Entered, Won or Lost entry for the sale for the same event, of any TicketStock
- **THEN** Create fails with AlreadyExists and stores nothing

#### Scenario: Presale winner in a general lottery
- **WHEN** the user's Order for 4 tickets of the event won in a presale and the event's per-account limit is 4
- **THEN** Create fails with FailedPrecondition and stores nothing

#### Scenario: Another seat type
- **WHEN** the user holds 2 S席 tickets for the event and enters for A席
- **THEN** Create fails with FailedPrecondition and stores nothing

### Requirement: Create refuses a bad authorization, event or sale

Create SHALL fail, storing nothing:
- with InvalidArgument when the new entry's Pending Order would not hold its card authorization (Order, "An entry's Order holds its card authorization");
- with FailedPrecondition when the TicketStock's event is not PUBLISHED, as for a 中止 (cancelled) concert;
- with FailedPrecondition when the sale or the TicketStock does not exist, or the sale's end time has passed at the moment the entry is stored.

#### Scenario: No card authorization
- **WHEN** Create is called without a card authorization
- **THEN** Create fails with InvalidArgument and stores nothing

#### Scenario: After the end time
- **WHEN** Create is called after the sale's end time
- **THEN** it fails with FailedPrecondition and stores nothing

#### Scenario: Unknown ticket stock
- **WHEN** the TicketStock does not exist
- **THEN** Create fails with FailedPrecondition and stores nothing

### Requirement: A repeated card authorization returns the first entry

When an Order already holds the given card authorization, Create SHALL return that Order and its entry and store nothing, also when a new entry would be refused, as after the end time.

#### Scenario: Same card authorization again
- **WHEN** Create is called with a card authorization an Order already holds, before or after the end time, or twice at the same time
- **THEN** that one Order and its entry are returned and nothing else is stored

### Requirement: A cancellation takes effect before or after the entry

A cancellation of the TicketStock's event SHALL take effect either before Create's check, which then refuses the entry, or after the entry is stored, so that LotteryEntry.EndEnteredByEvent finds it.

#### Scenario: Concert cancelled at the same moment
- **WHEN** the event is cancelled while Create runs for a stock of it
- **THEN** either Create fails with FailedPrecondition, or the entry is stored and the cancellation makes it Lost; no Entered entry of the CANCELLED event is left

### Requirement: A new entry is announced with it

When Create stores a new entry, it SHALL announce the entry as entered (LotteryEntry.Entered) together with it: the entry, its Pending Order and the announcement are stored or none of them is. The announcement SHALL carry the Pending Order, which names the entry, the user and the TicketStock. When the announcement cannot be recorded, Create SHALL fail with Unavailable and store nothing.

#### Scenario: Entry stored

- **WHEN** Create stores an entry for a user with no entry for the sale for the event
- **THEN** one new entry is announced, carrying its Pending Order with the user and the TicketStock

#### Scenario: Announcement cannot be recorded

- **WHEN** Create would store an entry and the announcement cannot be recorded
- **THEN** Create fails with Unavailable and no entry or Order is stored

### Requirement: Create announces nothing without a new entry

When Create returns an existing entry for a card authorization an Order already holds, or fails, it SHALL announce nothing.

#### Scenario: Same card authorization again

- **WHEN** Create is called with a card authorization an Order already holds
- **THEN** nothing is announced
