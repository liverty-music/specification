## ADDED Requirements

### Requirement: An entry the fan may make

A new LotteryEntry SHALL be allowed, given its sale (or no sale, when none exists), its Order's TicketStock, whether the Order's user already has an entry for the sale for the TicketStock's event, of any TicketStock of that event and in any state, and the tickets the user holds for that event, only when every one of these holds; they are checked in this order, and the first that fails decides the refusal:

1. The sale exists and is a Lottery sale that names the TicketStock's event ("Sale of an entry"); otherwise the entry is refused with FailedPrecondition.
2. The user has no entry for the sale for the event; otherwise the entry is refused with AlreadyExists.
3. The application for the Order's ticket count of the TicketStock's SeatType fits the event for the tickets the user holds (Event, "An account's application fits the event"); otherwise the entry is refused with FailedPrecondition.

#### Scenario: First entry that fits

- **WHEN** a user with no entry for a Lottery sale that names the event, holding no ticket for it, enters for 2 tickets
- **THEN** the entry is allowed

#### Scenario: No sale

- **WHEN** the sale does not exist
- **THEN** the entry is refused with FailedPrecondition

#### Scenario: Entry in a first-come sale

- **WHEN** the sale is a FirstCome sale
- **THEN** the entry is refused with FailedPrecondition

#### Scenario: Second entry for the event

- **WHEN** the user already has a Lost entry for the sale for the same event, of another TicketStock
- **THEN** the entry is refused with AlreadyExists

#### Scenario: Application does not fit

- **WHEN** the event's per-account limit is 4, the user holds 4 S席 tickets for the event from a presale and enters for 1 S席
- **THEN** the entry is refused with FailedPrecondition
