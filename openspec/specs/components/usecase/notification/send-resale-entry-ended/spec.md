# components/usecase/notification/send-resale-entry-ended Specification

## Purpose
NotificationUseCase.SendResaleEntryEnded tells a fan, by email and push notification, that their official resale (公式リセール) entry lapsed because its card authorization would expire, or ended without a ticket: it lost at the event's last draw, its concert was cancelled, it won but its card could not be charged, it won but the payment could not be completed before admission opened, or it won but a listing allocated to it was cancelled after the charge, so the charge is refunded.

```mermaid
sequenceDiagram
autonumber
participant UC as NotificationUseCase.SendResaleEntryEnded
participant ResaleEntry
participant User
participant Concert
Note over UC: runs for each ResaleEntry that became Lapsed or Lost
Note over UC: an Unavailable read runs it again, any other failure ends it and is reported for an admin; the email goes through EmailUseCase.Send
UC->>ResaleEntry: Get
UC->>User: Get
UC->>Concert: ListByIDs
UC->>ResaleEntry: SendEndedEmail "once per entry"
UC->>UC: Deliver "resale_entry_lapsed or resale_entry_lost, once per entry"
```

## Requirements

### Requirement: Lapse and loss messages

SendResaleEntryEnded SHALL run for each ResaleEntry that became Lapsed or Lost. It SHALL send the email of ResaleEntry.SendEndedEmail in the user's preferred language (Japanese when none), through EmailUseCase.Send, so a repeated announcement or run sends no second email. When Send fails, it SHALL end with that failure, which is reported for an admin.

#### Scenario: Mail unavailable

- **WHEN** ResaleEntry.SendEndedEmail fails with Unavailable and the mail service later answers
- **THEN** the email is sent once

#### Scenario: Mail service refuses

- **WHEN** ResaleEntry.SendEndedEmail fails with InvalidArgument
- **THEN** SendResaleEntryEnded ends with that failure and is reported for an admin

#### Scenario: Run again after the email was sent

- **WHEN** SendResaleEntryEnded runs again for the same entry after its email was sent
- **THEN** no second email is sent

### Requirement: SendResaleEntryEnded reads the entry, its user and the concert

SendResaleEntryEnded SHALL read the entry with ResaleEntry.Get, its user with User.Get and the event's concert with Concert.ListByIDs. When reading fails with Unavailable, it is run again; any other read failure ends with that failure, which is reported for an admin.

#### Scenario: Read refused

- **WHEN** reading fails with Internal
- **THEN** SendResaleEntryEnded ends with that failure, sends nothing and is reported for an admin

### Requirement: The email for a Lapsed resale entry

For a Lapsed entry, SendResaleEntryEnded SHALL send, with ResaleEntry.SendEndedEmail, in the user's preferred language (Japanese when none), a message naming the concert's title, date, venue and seat type and that the card authorization for the application expired before a resale ticket was found, that nothing was charged and that the fan can apply again while resale is open, with a link to the resale entry screen.

#### Scenario: Lapsed entry

- **WHEN** a fan's entry for 2 S席 lapses while resale of the event is open
- **THEN** the fan receives one email saying nothing was charged and inviting them to apply again, and one `resale_entry_lapsed` push saying the entry ended because the card authorization expired and asking them to apply again

### Requirement: The email for a Lost resale entry says why

For a Lost entry, except "listing cancelled", the message of ResaleEntry.SendEndedEmail SHALL name the concert's title, date, venue and seat type and, by its lost reason, that no resale ticket was left at the last draw, that the concert was cancelled, that the entry won but the card could not be charged so the win was cancelled, or that the entry won but the payment could not be completed before admission opened because of a problem at the payment provider, and that nothing was charged.

#### Scenario: Concert cancelled

- **WHEN** a fan's entry is Lost with the lost reason "concert cancelled"
- **THEN** the fan receives one email saying the concert was cancelled and nothing was charged, and one `resale_entry_lost` push saying the entry ended because the concert was cancelled

#### Scenario: Payment not completed before the show

- **WHEN** a fan's entry is Lost with the lost reason "payment not completed before the show"
- **THEN** the fan receives one email saying the entry won but the payment could not be completed before admission opened because of a problem at the payment provider, that nothing was charged, and that resale for the event has closed, and one `resale_entry_lost` push saying the win was cancelled because the payment could not be completed and that they were not charged

### Requirement: The email for a win cancelled because the listing is gone

For a Lost entry with the lost reason "listing cancelled", the message of ResaleEntry.SendEndedEmail SHALL name the concert's title, date, venue and seat type and that the entry won but the ticket allocated to it could no longer be sold, so the win was cancelled and the amount charged is refunded to the card.

#### Scenario: Listing cancelled

- **WHEN** a fan's entry is Lost with the lost reason "listing cancelled"
- **THEN** the fan receives one email and one `resale_entry_lost` push saying the win was cancelled because the ticket could no longer be sold and the amount charged is refunded to the card

### Requirement: A win not charged to the card invites applying again while resale is open

For a win cancelled because the card could not be charged, while resale of the event is still open (before its resale deadline) the message of ResaleEntry.SendEndedEmail SHALL also invite the fan to apply again with another card, with a link to the resale entry screen; after the deadline it SHALL say resale for the event has closed.

#### Scenario: Won but not charged while resale is open

- **WHEN** a fan's entry won at 12:00 two days before the event and became Lost with the lost reason "card could not be charged"
- **THEN** the fan receives one email saying the win was cancelled because the card could not be charged and that nothing was charged, inviting them to apply again with another card with a link to the resale entry screen, and one `resale_entry_lost` push saying the win was cancelled because the payment could not be completed, that they were not charged, and that they can apply again with another card

#### Scenario: Won but not charged after resale closed

- **WHEN** a fan's entry became Lost with the lost reason "card could not be charged" after the event's resale deadline
- **THEN** the email says the win was cancelled, nothing was charged and resale for the event has closed, and neither the email nor the push invites the fan to apply again

### Requirement: A resale entry push follows the email

After sending the email, SendResaleEntryEnded SHALL start NotificationUseCase.Deliver for the entry's user with a notification of type `resale_entry_lapsed` or `resale_entry_lost` whose subject is the ResaleEntry, named after the type and the entry; its message is the one the Notification entity renders for that type and lost reason, shorter than the email, and opens the resale entry screen; a run again for the same entry starts no second push.

#### Scenario: Lost at the last draw

- **WHEN** a fan's entry is Lost at the last draw
- **THEN** the fan receives one email saying no ticket was allocated and nothing was charged, and one `resale_entry_lost` push saying no ticket was allocated
