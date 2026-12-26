## ADDED Requirements

### Requirement: One seat admits one person

For a seat that is resold, either the listing fan or the winning fan SHALL be admitted, never both. No listing SHALL be allocated and no charge started once admission has opened. A listed Ticket that a draw allocated SHALL admit no one while OrderUseCase.Issue is charging the winning fan. When the charge does not succeed before admission opens, the win SHALL be cancelled, the winning fan SHALL be told and not charged, and the listing fan's Ticket SHALL be admitted by TicketUseCase.Admit as before.

#### Scenario: Won and charged before admission opens
- **WHEN** an event starts at 19:00, the 15:00 last draw allocates a fan's listing and the winning fan is charged at 15:01
- **THEN** at 16:00 the winning fan's new Ticket is admitted and the listing fan's Voided Ticket is refused

#### Scenario: Charge not possible before admission opens
- **WHEN** the payment provider cannot be reached from 15:00 and answers again at 16:10, and nothing was charged
- **THEN** the winning fan is told that the win was cancelled and nothing was charged, and the listing fan's Ticket is admitted

#### Scenario: Listing fan arrives while the outcome is unknown
- **WHEN** the listing fan is scanned at 16:05 while the payment provider still cannot say whether the winning fan was charged
- **THEN** staff see NG, the ticket is being resold, and nobody is admitted for that seat until the outcome is known

## MODIFIED Requirements

### Requirement: Resale closes at the last draw

No ticket SHALL be listed, applied for or allocated through official resale after the event's resale deadline, which is 4 hours before the start time and is when its last draw runs; a last draw that could not run then SHALL still run until admission opens. A listing that has not been allocated by then SHALL leave its Ticket valid for entry.

#### Scenario: Unsold at the deadline
- **WHEN** a fan's listing was not allocated by the last draw
- **THEN** the concert page offers no resale and the fan's Ticket is admitted at the venue

### Requirement: A ticket of a sold-out seat type is listed

After a TicketStock sold out, a signed-in fan holding Issued Tickets of it, bought first come or won in a lottery, SHALL be able to list one with ResaleListingUseCase.Create and see it Listed with ResaleListingUseCase.List; the Ticket stays valid for entry until a draw allocates it to another fan.

#### Scenario: One of two tickets listed
- **WHEN** a fan holding 2 S席 tickets of 5000 yen for an event whose S席 sold out lists one
- **THEN** ResaleListingUseCase.List shows the listing Listed at 5000 yen and both of the fan's Tickets stay 未入場 and valid for entry

#### Scenario: Lottery-won ticket listed
- **WHEN** a fan who won 2 S席 tickets in the event's lottery presale lists one after S席 sold out
- **THEN** the listing is Listed
