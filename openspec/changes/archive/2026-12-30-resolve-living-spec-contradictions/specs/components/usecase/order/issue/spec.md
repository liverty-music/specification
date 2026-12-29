## MODIFIED Requirements

### Requirement: Issuing a Checkout creates its Tickets and a Held Settlement

With the Order.Issue that makes a Checkout's Order Paid for its TicketStock's event, Issue SHALL:
- issue exactly as many Tickets as the Order's ticket count, each bound to the Order's user, for the stock's event, and Issued at the same time; the Tickets carry no copy of the user's full name or phone number;
- create a Held Settlement for the event and its Organizer, with one split paying that Organizer the Order's amount minus the platform fee at the Organizer's rate.

#### Scenario: Tickets and Settlement of a Checkout
- **WHEN** Issue runs for a holding Checkout whose 6000 yen Order for 2 tickets is of an Organizer at 8%
- **THEN** 2 Issued Tickets bound to the fan and a Held Settlement with one 5520 yen split are created

### Requirement: A Cancelled listing found after the charge refunds the whole charge

When the indivisible step that follows the charge of a Won ResaleEntry's Order finds a listing allocated to the entry Cancelled, because the Order of the fan who listed it was refunded after the draw (an admin's refund for a cancelled concert, or a dispute), it SHALL change nothing, and Issue SHALL refund the whole charge with Order.CreateRefund for the entry's Order and then make the entry Lost and its Order Void with ResaleEntry.RevertWin, with the lost reason "listing cancelled".

#### Scenario: Listing cancelled after the charge

- **WHEN** a Won entry for 1 ticket of 5000 yen was charged and, before its tickets were issued, the Order of the fan who listed its ticket was refunded
- **THEN** 5000 yen is refunded to the fan who made the entry, the entry is Lost with the lost reason "listing cancelled", its Order Void, no Ticket is issued and the listed Ticket stays Voided
