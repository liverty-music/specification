## MODIFIED Requirements

### Requirement: No draw allocates a listing once admission has opened

No draw SHALL allocate a listing once admission has opened, by the time at which the stock is drawn and not the scheduled time: from then on the last draw allocates nothing and ends every candidate as losing with the lost reason "no ticket left", "concert cancelled" when the event is no longer PUBLISHED, or "sale stopped" when it is PUBLISHED but not on sale.

#### Scenario: Last draw missed until admission opened

- **WHEN** the schedule was stopped at an event's 15:00 last draw and runs again at 16:00, when admission opens, with entries for 1 and 2 tickets still Entered and 3 listings still Listed
- **THEN** both entries are Lost with "no ticket left", their Orders Void, their card authorizations released and the fans told, and no listing is allocated

#### Scenario: Last draw started on time but drawn late

- **WHEN** the last draw is started for 15:00 and draws the stock only at 16:01, after admission opened at 16:00
- **THEN** every candidate is Lost with "no ticket left" and no listing is allocated

## ADDED Requirements

### Requirement: A draw of an event that is not on sale ends every candidate as losing

When the event of a TicketStock is PUBLISHED and Event.IsEventOnSale reports false for it at a draw, because its Organizer is deactivated, Draw SHALL allocate nothing and end every candidate as losing with the lost reason "sale stopped".

#### Scenario: Organizer deactivated

- **WHEN** at 12:00 a stock has Entered entries and free listings and its Organizer was deactivated at 11:00
- **THEN** every entry is Lost with "sale stopped", its Order Void and its card authorization released, and no listing is allocated
