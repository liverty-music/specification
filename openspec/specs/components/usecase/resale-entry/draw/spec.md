# components/usecase/resale-entry/draw Specification

## Purpose
ResaleEntryUseCase.Draw runs the official resale draws due at a time: for each TicketStock whose event has a draw at that time, it allocates the free listings to the Entered entries in random order, ends the entries that lapse or, at the last draw, lose, and records the outcome; the winners are charged from its announcement.

## Requirements

### Requirement: Draw runs every minute, also for a stock no longer SoldOut

Draw SHALL run on a schedule every minute with the scheduled time. A draw runs whether or not the stock is still SoldOut: when a ticket has come back to a stock that had sold out, its Listed listings are still allocated to its Entered entries, and only new listings and new applications are refused (entity/ticket-stock "Resale open at a time").

#### Scenario: No longer sold out

- **WHEN** a stock that sold out has one ticket back at 12:00 and has a free listing and an Entered entry for 1 ticket
- **THEN** the listing is allocated to the entry

### Requirement: Draw every stock due at a time

For every TicketStock whose event has a draw at the scheduled time Draw runs with ("Draw times of an event") and that has Entered entries, Draw SHALL draw that stock on its own, so a stock whose draw fails does not stop the draws of the other stocks at that time, and a stock is drawn at most once for a scheduled time.

#### Scenario: One stock's draw fails

- **WHEN** two stocks with Entered entries have a draw at 12:00 and the draw of the first fails
- **THEN** the second stock is still drawn

### Requirement: Draw lapses the candidates that do not take part

For each TicketStock it draws, Draw SHALL list the candidates with ResaleEntry.ListEnteredByTicketStock and end as lapsing every candidate that does not take part in the draw ("Taking part in a draw").

#### Scenario: Card authorization about to lapse

- **WHEN** at 12:00 an Entered entry's card authorization expires at 09:00 the next day
- **THEN** the entry is Lapsed, its Order Void, its card authorization released and the fan told to apply again

### Requirement: Draw allocates free listings in a random order

For each TicketStock it draws, Draw SHALL read the listings free for a draw at the current time, oldest first, leaving out each listing whose Ticket's Order is disputed (an open or unsettled Dispute), and go through the candidates that take part in the draw in a random order, giving each, all-or-nothing, as many listings as its ticket count while enough remain.

#### Scenario: More applications than listings

- **WHEN** at 12:00 a stock has 3 free listings and Entered entries for 2, 2 and 1 tickets, all with card authorizations valid for a week
- **THEN** the entries are taken in a random order and the listings go to entries that fit, for example the first entry for 2 and the entry for 1, while the other entry for 2 stays Entered

#### Scenario: No listing yet

- **WHEN** a draw that is not the last finds no free listing
- **THEN** every candidate whose card authorization stays valid stays Entered

#### Scenario: Listing of a disputed order

- **WHEN** at 12:00 a stock's only free listing is of a Ticket whose Order has an Open Dispute, and an entry for 1 ticket is Entered
- **THEN** the listing is not allocated and the entry stays Entered

#### Scenario: Listing of an admitted ticket

- **WHEN** a draw finds only a Listed listing whose Ticket has an admit time and an entry for 1 ticket is Entered
- **THEN** the listing is not allocated

### Requirement: The last draw ends every candidate that won nothing as losing

At the last draw of a TicketStock's event, Draw SHALL end as losing every candidate of that stock that won nothing, with the lost reason "no ticket left".

#### Scenario: Last draw

- **WHEN** the event's last draw allocates every free listing and an entry for 2 tickets gets none
- **THEN** that entry is Lost, its Order Void, its card authorization released and the fan told the result

### Requirement: Draw records the outcome and starts no other work

For each TicketStock it draws, Draw SHALL record the outcome with ResaleEntry.PersistDrawOutcome. Draw SHALL start no other work itself: ResaleEntry.PersistDrawOutcome announces each entry it records, and the work that follows runs from that announcement: OrderUseCase.Issue for each Won entry's Order, and for each Lapsed or Lost entry OrderUseCase.ReleaseCardAuthorization for its Order and NotificationUseCase.SendResaleEntryEnded.

#### Scenario: Won entry's order issued from the announcement

- **WHEN** a draw records an entry for 2 tickets as Won
- **THEN** ResaleEntry.PersistDrawOutcome announces the entry and OrderUseCase.Issue runs for its Order from that announcement

### Requirement: A draw of a concert no longer PUBLISHED ends every candidate as losing

When the event of a TicketStock with Entered entries is no longer PUBLISHED at a scheduled draw time of that stock, as for a 中止 (cancelled) concert, Draw SHALL allocate nothing and end every candidate as losing, as at the last draw, with the lost reason "concert cancelled".

#### Scenario: Concert cancelled

- **WHEN** at 12:00 the event of a stock with Entered entries is CANCELLED
- **THEN** every entry is Lost with its Order Void, its card authorization released and the fan told, and no listing is allocated

### Requirement: A missed last draw is run at the next scheduled time

The schedule of Draw does not run a scheduled time that passed while it was stopped, so a stock that still has Entered entries after its event's resale deadline missed its last draw: at the next scheduled time Draw SHALL run that stock's last draw.

#### Scenario: Last draw missed

- **WHEN** the schedule was stopped at an event's 15:00 last draw and runs again at 15:05, admission opens at 16:00, and entries for 1 and 2 tickets are still Entered and 3 listings still Listed
- **THEN** the last draw runs, both entries are Won and the 3 listings are allocated to them

### Requirement: No draw allocates a listing once admission has opened

No draw SHALL allocate a listing once admission has opened, by the time at which the stock is drawn and not the scheduled time: from then on the last draw allocates nothing and ends every candidate as losing with the lost reason "no ticket left", or "concert cancelled" when the event is no longer PUBLISHED.

#### Scenario: Last draw missed until admission opened

- **WHEN** the schedule was stopped at an event's 15:00 last draw and runs again at 16:00, when admission opens, with entries for 1 and 2 tickets still Entered and 3 listings still Listed
- **THEN** both entries are Lost with "no ticket left", their Orders Void, their card authorizations released and the fans told, and no listing is allocated

#### Scenario: Last draw started on time but drawn late

- **WHEN** the last draw is started for 15:00 and draws the stock only at 16:01, after admission opened at 16:00
- **THEN** every candidate is Lost with "no ticket left" and no listing is allocated
