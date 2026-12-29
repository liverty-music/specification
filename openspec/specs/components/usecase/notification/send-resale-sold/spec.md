# components/usecase/notification/send-resale-sold Specification

## Purpose
NotificationUseCase.SendResaleSold tells a fan that a ticket they listed for official resale (公式リセール) was bought by another fan and how much they are refunded, once the refund is made.

```mermaid
sequenceDiagram
autonumber
participant UC as NotificationUseCase.SendResaleSold
participant ResaleListing
participant User
participant Order
participant Concert
Note over UC: runs for each ResaleListing announced as refunded
Note over UC: an Unavailable read runs it again, any other failure ends it and is reported for an admin; the email goes through EmailUseCase.Send
UC->>ResaleListing: Get
UC->>User: Get
break User.Get fails with NotFound
  Note over UC: send nothing and succeed
end
UC->>Order: Get
UC->>Concert: ListByIDs
UC->>ResaleListing: SendSoldEmail "once per listing"
```

## Requirements

### Requirement: Sold email after every refunded listing

SendResaleSold SHALL run for each ResaleListing announced as refunded, with its user, its Order and its event. It SHALL read:
- the listing with ResaleListing.Get;
- the listing's user with User.Get;
- the Order with Order.Get;
- the event's concert with Concert.ListByIDs.

It SHALL send the email of ResaleListing.SendSoldEmail through EmailUseCase.Send, so a repeated announcement or a run again after a stop sends no second email.

#### Scenario: Listing announced twice
- **WHEN** the same announcement is delivered twice
- **THEN** the user receives one email

#### Scenario: Mail unavailable
- **WHEN** ResaleListing.SendSoldEmail fails with Unavailable and the mail service later answers
- **THEN** the email is sent once

### Requirement: The sold email states the concert, price, fee and refund amount

For a refunded ResaleListing, SendResaleSold SHALL send, with ResaleListing.SendSoldEmail to the user's email address and in the user's preferred language (Japanese when none), a message stating:
- the concert's title, date and venue;
- that one ticket was resold through official resale;
- the price, the resale fee and the refund amount, 税込 (tax-inclusive).

#### Scenario: Sold email
- **WHEN** a listing priced 5000 yen is announced as refunded
- **THEN** its user receives one email with the concert, the price 5000 yen, the fee 500 yen and the refund 4500 yen

### Requirement: The sold email states the refund card and the ticket's validity

The message of ResaleListing.SendSoldEmail, sent for a listing and its Order, SHALL also state:
- that the refund goes to the card with the Order's card brand and last four digits, and that when it appears on the statement depends on the card issuer;
- that the resold ticket is no longer valid for entry.

#### Scenario: Refund card of a sold listing
- **WHEN** a listing whose Order was paid with a VISA card ending in 1234 is announced as refunded
- **THEN** the email says the refund goes to the card VISA ending in 1234, that when it appears on the statement depends on the card issuer, and that the resold ticket is no longer valid for entry

### Requirement: What SendResaleSold does when reading or sending fails

When SendResaleSold's reading fails with Unavailable, it is run again; any other read failure ends with that failure, which is reported for an admin. When Send fails, it SHALL end with that failure, which is reported for an admin. When the listing's user no longer exists (User.Get fails with NotFound), because the user deleted their account after the sale, it SHALL send nothing and succeed: the refund does not depend on the user, and there is no one left to tell.

#### Scenario: Read refused
- **WHEN** reading fails with Internal
- **THEN** SendResaleSold ends with that failure, sends nothing and is reported for an admin

#### Scenario: Mail service refuses
- **WHEN** ResaleListing.SendSoldEmail fails with InvalidArgument
- **THEN** SendResaleSold ends with that failure and is reported for an admin

#### Scenario: Listing's user deleted

- **WHEN** a listing is announced as refunded and its user no longer exists
- **THEN** SendResaleSold sends no email and returns without an error, so the announcement is not delivered again
