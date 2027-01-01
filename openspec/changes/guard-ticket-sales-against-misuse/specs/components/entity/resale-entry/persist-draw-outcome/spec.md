## MODIFIED Requirements

### Requirement: Record a draw all together

PersistDrawOutcome SHALL take a TicketStock, a draw time, the winning entries each with the listings allocated to it, the lapsing entries and the losing entries. In one indivisible step it SHALL:
- make every winner Won with the draw time and allocate its listings to it;
- make every lapsing entry Lapsed and every loser Lost with the draw time and its lost reason (no ticket left at the last draw, the concert cancelled, or the sale stopped), and make their Orders Void.

#### Scenario: Outcome recorded
- **WHEN** a draw at 12:00 records one winner of 2 listings, one lapsed entry and no loser
- **THEN** the winner is Won with both listings allocated, the lapsed entry is Lapsed and its Order Void, and both have the draw time 12:00

#### Scenario: Last draw
- **WHEN** the last draw records the remaining Entered entries as losers
- **THEN** they are Lost with the lost reason "no ticket left" and their Orders Void

#### Scenario: Sale stopped
- **WHEN** a draw records its candidates as losers because the event is not on sale
- **THEN** they are Lost with the lost reason "sale stopped" and their Orders Void
