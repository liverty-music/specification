## MODIFIED Requirements

### Requirement: Record a draw all together

PersistDrawOutcome SHALL take a TicketStock, a draw time, the winning entries each with the listings allocated to it, the lapsing entries and the losing entries. In one indivisible step it SHALL:
- make every winner Won with the draw time and allocate its listings to it;
- make every lapsing entry Lapsed and every loser Lost with the draw time and its lost reason (no ticket left at the last draw, or the concert cancelled), and make their Orders Void;
- do this only for entries that are still Entered and listings that are still free for a draw at the draw time.
When an entry is no longer Entered or a listing is no longer free, it SHALL fail with FailedPrecondition and record nothing.

#### Scenario: Outcome recorded
- **WHEN** a draw at 12:00 records one winner of 2 listings, one lapsed entry and no loser
- **THEN** the winner is Won with both listings allocated, the lapsed entry is Lapsed and its Order Void, and both have the draw time 12:00

#### Scenario: Listing withdrawn meanwhile
- **WHEN** one of the winner's listings was withdrawn after the draw read it
- **THEN** PersistDrawOutcome fails with FailedPrecondition and records nothing

#### Scenario: Last draw
- **WHEN** the last draw records the remaining Entered entries as losers
- **THEN** they are Lost with the lost reason "no ticket left" and their Orders Void

#### Scenario: Ticket admitted meanwhile
- **WHEN** the Ticket of one of the winner's listings was admitted after the draw read the listing
- **THEN** PersistDrawOutcome fails with FailedPrecondition and records nothing

#### Scenario: Draw and admission at the same moment
- **WHEN** a draw allocating a listing and a Ticket.Admit of its Ticket run at the same time
- **THEN** either the Ticket is admitted and the draw records nothing, or the listing is allocated and Admit reports BeingSold
