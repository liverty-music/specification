# components/entity/lottery-entry Specification

## Purpose

A LotteryEntry is how one fan's Order takes part in a Lottery TicketSale: a request for a companion group of tickets of the Order's TicketStock, allocated all-or-nothing, paid by the card authorization placed on the fan's card for the Order's amount until the draw. It is made when the fan confirms after authorizing their card, and takes part in the draw from then on. A fan enters a sale at most once for each event it names. The fan's 本人確認 (identity check) details are the User's full name and phone number.

| attribute | meaning | constraint |
|-----------|---------|------------|
| id | the entry's identity | required, assigned on creation |
| order | the Order it enters | required; one LotteryEntry per Order |
| sale | the Lottery TicketSale entered | required; one entry per sale, event and user |
| state | lifecycle | Entered, Won or Lost |
| draw position | the entry's position in its sale's random draw order for its TicketStock | absent before the draw; set only by the draw |
| lost reason | why the entry lost: not drawn, the card could not be charged, or the concert was cancelled | present exactly when the state is Lost |

Events announced about it:

| event | announced by | carries |
|-------|--------------|---------|
| LotteryEntry.Entered | LotteryEntry.Create | the entry's Pending Order, with its user and TicketStock |
| LotteryEntry.Won | LotteryEntry.PersistDrawOutcome | the entry in state Won, with its draw position |
| LotteryEntry.Lost | LotteryEntry.PersistDrawOutcome, LotteryEntry.RevertWin, LotteryEntry.EndEnteredByEvent | the entry in state Lost, with its lost reason |

```mermaid
erDiagram
  Order ||--o| LotteryEntry : "is entered as"
  TicketSale ||--o{ LotteryEntry : "receives"
```

```mermaid
stateDiagram-v2
  [*] --> Entered
  Entered --> Won
  Entered --> Lost
  Won --> Lost
  Won --> [*]
  Lost --> [*]
```

## Requirements

### Requirement: A new entry is Entered

A LotteryEntry SHALL be created in state Entered, without a draw position, for an Order that has its card authorization.

#### Scenario: New entry
- **WHEN** a LotteryEntry is created
- **THEN** its state is Entered, its Order has its card authorization and it has no draw position

### Requirement: Sale of an entry

A LotteryEntry SHALL belong to a Lottery sale that names its Order's event.

#### Scenario: Lottery sale of the event
- **WHEN** a LotteryEntry belongs to a Lottery sale that names the event of its Order's TicketStock
- **THEN** it is valid

#### Scenario: First-come sale
- **WHEN** a LotteryEntry belongs to a FirstCome sale
- **THEN** it is invalid

### Requirement: An entry the fan may make

A new LotteryEntry SHALL be allowed, given its sale (or no sale, when none exists), its Order's TicketStock, whether the Order's user already has an entry for the sale for the TicketStock's event, of any TicketStock of that event and in any state, and the tickets the user holds for that event, only when checks 1 and 2 of "A new entry needs its sale and no earlier entry" and check 3 of "A new entry's application must fit" hold, checked in this order; the first that fails decides the refusal.

#### Scenario: First entry that fits

- **WHEN** a user with no entry for a Lottery sale that names the event, holding no ticket for it, enters for 2 tickets
- **THEN** the entry is allowed

### Requirement: A new entry needs its sale and no earlier entry

A new LotteryEntry SHALL first pass these checks. The TicketStock is its Order's, the user is the Order's user, and the user has an entry for the sale for the event when they have one of any TicketStock of that event, in any state:

1. The sale exists and is a Lottery sale that names the TicketStock's event ("Sale of an entry"); otherwise the entry is refused with FailedPrecondition.
2. The user has no entry for the sale for the event; otherwise the entry is refused with AlreadyExists.

#### Scenario: No sale

- **WHEN** the sale does not exist
- **THEN** the entry is refused with FailedPrecondition

#### Scenario: Entry in a first-come sale

- **WHEN** the sale is a FirstCome sale
- **THEN** the entry is refused with FailedPrecondition

#### Scenario: Second entry for the event

- **WHEN** the user already has a Lost entry for the sale for the same event, of another TicketStock
- **THEN** the entry is refused with AlreadyExists

### Requirement: A new entry's application must fit

After checks 1 and 2, a new LotteryEntry SHALL pass this check on its Order's TicketStock and its Order's user:

3. The application for the Order's ticket count of the TicketStock's SeatType fits the event for the tickets the user holds (Event, "An account's application fits the event"); otherwise the entry is refused with FailedPrecondition.

#### Scenario: Application does not fit

- **WHEN** the event's per-account limit is 4, the user holds 4 S席 tickets for the event from a presale and enters for 1 S席
- **THEN** the entry is refused with FailedPrecondition
