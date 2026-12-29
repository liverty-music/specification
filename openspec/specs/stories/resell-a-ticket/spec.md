# stories/resell-a-ticket Specification

## Purpose
A fan who holds tickets of a seat type and cannot attend lists one through official resale (公式リセール) after that seat type sold out for the event, whether the tickets were bought first come or won in a lottery. Another fan applies for resale tickets of the seat type; a daily draw at 12:00, and a last one 4 hours before the start time, allocates the listed tickets to applications, the winning fan is charged face value and receives new tickets in their own name, and the listing fan is refunded the face value minus the 10% resale fee, while the Organizer is paid once per seat.

```mermaid
eventmodeling
tf 01 ui Fan_Tickets
tf 02 cmd ResaleListingUseCase_Create
tf 03 rmo ResaleListingUseCase_List
tf 04 ui Fan_Tickets
rf 05 ui Fan_ResaleEntry
tf 06 cmd ResaleEntryUseCase_AuthorizeCard
rf 07 pcr External_PaymentProvider
rf 08 cmd ResaleEntryUseCase_Confirm ->> 05 ->> 07
rf 09 cmd ResaleEntryUseCase_Withdraw ->> 05
tf 10 evt ResaleEntry_Withdrawn
rf 11 pcr Schedule_ResaleDraw
tf 12 cmd ResaleEntryUseCase_Draw
tf 13 evt ResaleEntry_Won
rf 14 evt ResaleEntry_Lapsed ->> 12
rf 15 evt ResaleEntry_Lost ->> 12
rf 16 cmd OrderUseCase_Issue ->> 13
tf 17 evt Order_Paid
tf 18 cmd TicketJourneyUseCase_MarkPaid
rf 19 cmd NotificationUseCase_SendOrderConfirmation ->> 17
rf 20 evt ResaleListing_Sold ->> 16
tf 21 cmd ResaleListingUseCase_RefundSold
tf 22 evt ResaleListing_Refunded
tf 23 cmd NotificationUseCase_SendResaleSold
rf 24 cmd OrderUseCase_ReleaseCardAuthorization ->> 10 ->> 14 ->> 15
rf 25 cmd NotificationUseCase_SendResaleEntryEnded ->> 14 ->> 15
rf 26 rmo TicketUseCase_List ->> 17
tf 27 ui Fan_Tickets
rf 28 ui VenueStaff_Scanner
tf 29 cmd TicketUseCase_Admit
rf 30 pcr Schedule_SettlementDue
tf 31 cmd SettlementUseCase_ReleaseDueSettlements
```

## Requirements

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

### Requirement: A resale listing is drawn to an applying fan, who is charged

After a TicketStock sold out, a signed-in fan holding Issued Tickets of it SHALL be able to list one with ResaleListingUseCase.Create. Another signed-in fan SHALL be able to apply for resale tickets of the stock with ResaleEntryUseCase.AuthorizeCard and ResaleEntryUseCase.Confirm. At the next daily draw (ResaleEntryUseCase.Draw) the listing SHALL be allocated to an applying fan whose ticket count fits, and OrderUseCase.Issue SHALL charge that fan.

#### Scenario: A listing drawn to an applying fan
- **WHEN** a fan lists an Issued Ticket of a sold-out TicketStock, another fan applies for 1 ticket of the stock, and the next daily draw runs
- **THEN** the listing is allocated to the applying fan, and that fan is charged

### Requirement: A ticket is resold and its fan refunded

When OrderUseCase.Issue has charged the fan a resale listing was allocated to (the other fan), the listed Ticket of the fan who listed it (the first fan) SHALL then be Voided, the other fan SHALL hold a new Issued Ticket for the event in TicketUseCase.List and receive the purchase confirmation email, and within 2 minutes of the charge the first fan SHALL be refunded the refund amount and receive the sold email.

#### Scenario: One of two tickets resold
- **WHEN** a fan holding 2 tickets of 5000 yen for a sold-out stock lists one, another fan applies for 1 ticket, and the 12:00 draw runs
- **THEN** the other fan is charged 5000 yen and holds 1 Issued Ticket, the first fan holds 1 Issued and 1 Voided Ticket, is refunded 4500 yen within 2 minutes and receives one sold email, and ResaleListingUseCase.List shows the listing Sold and refunded

### Requirement: Nobody gets a seat twice and nobody is charged without a ticket

A listing SHALL be allocated to at most one entry at a time and sold to at most one fan. A fan whose entry does not win SHALL NOT be charged and SHALL have their card authorization released. A listing withdrawn before a draw allocates it SHALL NOT be sold.

#### Scenario: Two fans, one listing
- **WHEN** one listing is free and two fans have each applied for 1 ticket before the 12:00 draw
- **THEN** the draw allocates it to one of them, who is charged, and the other stays waiting for the next draw and is not charged

#### Scenario: Withdrawn before the draw
- **WHEN** the listing fan withdraws before the 12:00 draw
- **THEN** the draw allocates nothing from that listing and the fan's Ticket is 未入場 (not yet entered)

#### Scenario: Nobody wins at the last draw
- **WHEN** at the event's last draw a fan's entry for 2 tickets finds only 1 free listing
- **THEN** the fan is not charged, their card authorization is released and they receive the loss email and push

### Requirement: A lapsed application is told to apply again

A fan whose resale entry lapses because its card authorization would expire before it could be charged SHALL NOT be charged, SHALL have the card authorization released, and SHALL receive an email and a push notification inviting them to apply again; applying again SHALL be possible while resale is open.

#### Scenario: Authorization about to expire
- **WHEN** a fan's entry still waits at the draw before its card authorization expires
- **THEN** the entry lapses at that draw, the fan is told by email and push, and the fan can apply again from the resale entry screen

### Requirement: A fan can withdraw a waiting application

A fan whose resale entry is still waiting for a draw SHALL be able to withdraw it; they SHALL NOT be charged, their card authorization SHALL be released, and no later draw SHALL allocate them a ticket.

#### Scenario: Plans changed
- **WHEN** a fan applied for 2 tickets and withdraws the application before the 12:00 draw
- **THEN** the 12:00 draw allocates them nothing, they are not charged, and the hold on their card is released

### Requirement: The Organizer is paid once per seat

A resale SHALL leave the Organizer's total payout for the event as it was before, to within 1 yen per resold ticket from rounding.

#### Scenario: Payout after a resale
- **WHEN** an Organizer at a 5% rate sold 2 tickets of 5000 yen to one fan and one of them was resold through a resale draw
- **THEN** the Held Settlements of the two Orders together pay the Organizer 9500 yen

### Requirement: Resale ends when the event is cancelled

A fan waiting for a resale draw of an event that is cancelled (中止) SHALL NOT be charged, SHALL have their card authorization released and SHALL be told the application ended.

#### Scenario: Cancelled before the draw
- **WHEN** a fan's entry waits for a draw and the concert is cancelled
- **THEN** at the next draw time the entry is Lost, nothing is charged, the hold on the card is released and the fan is told

### Requirement: One seat admits one person

For a seat that is resold, either the listing fan or the winning fan SHALL be admitted, never both. No listing SHALL be allocated and no charge started once admission has opened. A listed Ticket that a draw allocated SHALL admit no one while OrderUseCase.Issue is charging the winning fan. When the charge does not succeed before admission opens, the win SHALL be cancelled, the winning fan SHALL be told and not charged, and the listing fan's Ticket SHALL be admitted by TicketUseCase.Admit.

#### Scenario: Won and charged before admission opens

- **WHEN** an event starts at 19:00, the 15:00 last draw allocates a fan's listing and the winning fan is charged at 15:01
- **THEN** at 16:00 the winning fan's new Ticket is admitted and the listing fan's Voided Ticket is refused

#### Scenario: Charge not possible before admission opens

- **WHEN** the payment provider cannot be reached from 15:00 and answers again at 16:10, and nothing was charged
- **THEN** the winning fan is told that the win was cancelled and nothing was charged, and the listing fan's Ticket is admitted

#### Scenario: Listing fan arrives while the outcome is unknown

- **WHEN** the listing fan is scanned at 16:05 while the payment provider still cannot say whether the winning fan was charged
- **THEN** staff see NG, the ticket is being resold, and nobody is admitted for that seat until the outcome is known
