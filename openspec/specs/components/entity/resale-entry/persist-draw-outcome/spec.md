# components/entity/resale-entry/persist-draw-outcome Specification

## Purpose
Records the outcome of one resale draw of one TicketStock: the entries that won with their listings, the entries that lapsed and, at the last draw, the entries that lost.

## Requirements

### Requirement: Record a draw all together

PersistDrawOutcome SHALL take a TicketStock, a draw time, the winning entries each with the listings allocated to it, the lapsing entries and the losing entries. In one indivisible step it SHALL:
- make every winner Won with the draw time and allocate its listings to it;
- make every lapsing entry Lapsed and every loser Lost with the draw time and its lost reason (no ticket left at the last draw, or the concert cancelled), and make their Orders Void.

#### Scenario: Outcome recorded
- **WHEN** a draw at 12:00 records one winner of 2 listings, one lapsed entry and no loser
- **THEN** the winner is Won with both listings allocated, the lapsed entry is Lapsed and its Order Void, and both have the draw time 12:00

#### Scenario: Last draw
- **WHEN** the last draw records the remaining Entered entries as losers
- **THEN** they are Lost with the lost reason "no ticket left" and their Orders Void

### Requirement: A draw records only Entered entries and free listings

In the same indivisible step that records a draw, PersistDrawOutcome SHALL record it only for entries that are still Entered and listings that are still free for a draw at the draw time.
When an entry is no longer Entered or a listing is no longer free, it SHALL fail with FailedPrecondition and record nothing.

#### Scenario: Listing withdrawn meanwhile
- **WHEN** one of the winner's listings was withdrawn after the draw read it
- **THEN** PersistDrawOutcome fails with FailedPrecondition and records nothing

#### Scenario: Ticket admitted meanwhile
- **WHEN** the Ticket of one of the winner's listings was admitted after the draw read the listing
- **THEN** PersistDrawOutcome fails with FailedPrecondition and records nothing

#### Scenario: Draw and admission at the same moment
- **WHEN** a draw allocating a listing and a Ticket.Admit of its Ticket run at the same time
- **THEN** either the Ticket is admitted and the draw records nothing, or the listing is allocated and Admit reports BeingSold

### Requirement: Each recorded entry is announced with the draw

PersistDrawOutcome SHALL announce each entry it makes Won as won (ResaleEntry.Won), each it makes Lapsed as lapsed (ResaleEntry.Lapsed) and each it makes Lost as lost (ResaleEntry.Lost), as it is after the draw, together with the outcome: the outcome and its announcements are stored together or not at all. When an announcement cannot be recorded, PersistDrawOutcome SHALL fail with Unavailable and record nothing.

#### Scenario: Three entries recorded
- **WHEN** a draw records one entry Won, one Lapsed and one Lost
- **THEN** the entries are announced as won, lapsed and lost, one announcement each

#### Scenario: Announcement cannot be recorded
- **WHEN** an entry's announcement cannot be recorded
- **THEN** PersistDrawOutcome fails with Unavailable and no entry, listing or Order changes
