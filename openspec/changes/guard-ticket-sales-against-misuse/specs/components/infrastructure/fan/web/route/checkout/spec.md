## MODIFIED Requirements

### Requirement: The checkout says why the tickets could not be held

When continuing fails with FailedPrecondition, the checkout SHALL re-read the event's sales with TicketSaleUseCase.ListByEvent and say the sale has ended, sold out or was cancelled when the sale's window is closed or the TicketStock is SoldOut, that the fan's tickets for the event are of another seat type when they are, and that the limit on holds was reached when the failure carries a retry time, and that the per-account limit was reached otherwise.

#### Scenario: Last tickets in other checkouts

- **WHEN** continuing fails because the remaining tickets are held by others
- **THEN** the screen says the tickets are sold out for now, that other fans are checking out, and that they may be available again in a few minutes

#### Scenario: Over the limit

- **WHEN** continuing fails because the fan would exceed the per-account limit
- **THEN** the screen says how many tickets one account may hold for the event, counting the tickets it already holds and has applied for

#### Scenario: Another seat type held

- **WHEN** continuing fails because the fan holds A席 tickets for the event and chose S席
- **THEN** the screen says the fan's tickets for this date are A席 and one account holds one seat type per date

#### Scenario: Sale ended before continuing

- **WHEN** continuing fails because the sale ended or sold out after the fan opened the checkout
- **THEN** the screen re-reads the sale and says it has ended or sold out, not that the limit was reached

## ADDED Requirements

### Requirement: A failed load offers to try again

When the checkout cannot be loaded because the concert, the sale or the seat type does not exist, the screen SHALL say so. When loading fails for any other reason, it SHALL say that it could not be loaded and offer an action to try again.

#### Scenario: Network failure

- **WHEN** loading the checkout fails with Unavailable
- **THEN** the screen says it could not be loaded and offers to try again, and trying again loads it

#### Scenario: Unknown concert

- **WHEN** loading the checkout fails with NotFound
- **THEN** the screen says that it was not found and offers no action to try again

### Requirement: A fan who let too many holds end is told when to come back

When the tickets cannot be held because 3 of the fan's holds for the event that started in the last 24 hours ended without a purchase, the checkout SHALL say so, name the retry time the failure carries, and link back to the Concert page. It SHALL say on the count step, before the first hold, that tickets are held at most 3 times in 24 hours.

#### Scenario: Fourth hold refused

- **WHEN** a fan whose three holds expired today continues from the count step
- **THEN** the screen says why the tickets were not held and when the fan can try again

#### Scenario: Told before the first hold

- **WHEN** a fan opens the count step and holds no tickets yet
- **THEN** it says that tickets are held at most 3 times in 24 hours without a purchase
