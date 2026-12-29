# components/usecase/ticket-journey/mark-lost Specification

## Purpose
TicketJourneyUseCase.MarkLost records Lost on a fan's ticket journey for an event once their lottery entry on the platform is lost, outside the draw's own transaction, so a failure here never fails or undoes the draw.

## Requirements

### Requirement: Lost after a lost lottery entry

MarkLost SHALL run for each lottery entry announced as lost (LotteryEntry.Lost). When its lost reason is not that the concert was cancelled, it SHALL read the entry's Order with Order.Get for its user and that Order's TicketStock with TicketStock.Get for the event, and, unless another Entered or Won lottery entry of the user is for the same event, record Lost, set by the platform, for the user's journey for the event through TicketJourney.UpsertIfReplaceable. It SHALL NOT raise a hype level.

#### Scenario: Not drawn

- **WHEN** a fan whose journey for the event is Applied has their only entry announced lost as not drawn
- **THEN** the journey is Lost set by the platform

#### Scenario: Card could not be charged

- **WHEN** a fan whose journey is Applied has their only entry announced lost because the card could not be charged
- **THEN** the journey is Lost set by the platform

#### Scenario: Fan already has a ticket

- **WHEN** an entry is announced lost for a fan whose journey for the event is Paid
- **THEN** the journey stays Paid

#### Scenario: No journey

- **WHEN** an entry is announced lost for a fan who removed their journey for the event
- **THEN** the fan's journey is Lost set by the platform

### Requirement: MarkLost records nothing for a cancelled concert

MarkLost SHALL record nothing when the entry's lost reason is that the concert was cancelled.

#### Scenario: Concert cancelled

- **WHEN** an entry is announced lost because the concert was cancelled
- **THEN** the fan's journey is unchanged

### Requirement: Another Entered or Won lottery entry for the event holds Lost back

When the lost reason is not that the concert was cancelled, MarkLost SHALL read the entries of the user of the lost entry's Order (Order.Get) with LotteryEntry.ListByUser and, for each other entry that is Entered or Won, its Order's TicketStock with TicketStock.Get; it SHALL record nothing when one of those entries is for the same event as the lost entry, because that entry's result decides the journey. A checkout or a resale entry SHALL NOT hold the record back.

#### Scenario: Another entry still open

- **WHEN** a fan's presale entry is announced lost while their entry in another sale of the event is Entered
- **THEN** the journey stays Applied

#### Scenario: The other entry is lost too

- **WHEN** that other entry is later announced lost as not drawn
- **THEN** the journey is Lost set by the platform

#### Scenario: Open checkout

- **WHEN** an entry is announced lost while the fan holds an unpaid checkout for the event
- **THEN** the journey is Lost set by the platform

### Requirement: MarkLost is safe to run again and is retried on a failure

Running MarkLost again for the same entry SHALL leave the journey as the first run left it, when neither the journey nor the user's lottery entries have changed in between. When a read or UpsertIfReplaceable fails, MarkLost SHALL fail with that error and is run again.

#### Scenario: Recording fails

- **WHEN** TicketJourney.UpsertIfReplaceable fails with Unavailable
- **THEN** MarkLost fails and the journey is Lost when it runs again
