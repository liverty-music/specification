## MODIFIED Requirements

### Requirement: GetOrCreateHeld judges a start at the time it starts the checkout

GetOrCreateHeld SHALL judge its TicketStock, TicketSale, User, count and ReferralCode at the time it starts the Checkout. That time SHALL be no earlier than the time of any commit or start of a Checkout for the same TicketStock that finished before it, and it is the new Checkout's create time, from which its hold expiry follows unless it replaces a holding Checkout.

#### Scenario: Start judged after a commit it waited for
- **WHEN** a fan's start for the last 2 tickets runs while another fan's Checkout holding them, expiring at 18:15, is committed at 18:14:59.900, and the start finishes after that commit
- **THEN** the start counts those 2 tickets as sold and fails with ResourceExhausted

## ADDED Requirements

### Requirement: A Checkout that replaces another keeps its hold expiry

When GetOrCreateHeld makes a holding Checkout of the User for the TicketStock Released and creates a new one, the new Checkout SHALL have the hold expiry of the replaced one, so changing the count never holds tickets for longer.

#### Scenario: Count changed again and again

- **WHEN** a fan starts a checkout at 18:00 and starts again with another count at 18:05 and at 18:14
- **THEN** the last Checkout's hold expires at 18:15

### Requirement: At most 3 holds without a purchase per event in 24 hours

GetOrCreateHeld SHALL hold nothing and fail with FailedPrecondition and a retry time, 24 hours after the first of the three started, when the User has no holding Checkout for the TicketStock and 3 of the User's holds for the event, whatever the seat type, that started in the last 24 hours ended without a purchase, as Expired or Released. Checkouts that replaced one another SHALL count as one hold, started when the first of them did, and as none when one of them is Committed or Completed.

#### Scenario: Fourth hold

- **WHEN** three holds of a fan for an event expired today and the fan starts a checkout for it
- **THEN** GetOrCreateHeld fails with FailedPrecondition and the retry time, and nothing is held

#### Scenario: First hold started more than a day ago

- **WHEN** three holds of a fan for an event expired, the first started at 18:00 yesterday and the others later, and the fan starts a checkout at 18:05 today
- **THEN** the tickets are held

#### Scenario: Hold that began before the 24 hours and was changed within them

- **WHEN** a fan started a hold 24 hours and 10 minutes ago, changed the count 5 minutes later and 7 minutes after that, let it expire, and has let two later holds expire
- **THEN** that hold started more than 24 hours ago, does not count, and the fan can start another

#### Scenario: Count changed within a hold

- **WHEN** a fan changed the count four times within one hold, which then expired
- **THEN** it counts as one hold and the fan can start another

#### Scenario: Bought after changing the count

- **WHEN** a fan changed the count, bought the tickets within that hold, and two later holds for the event expired today
- **THEN** the hold of the purchase does not count and the fan can start another Checkout within the per-account limit

#### Scenario: Payment failed after the order was placed

- **WHEN** a fan placed the order within a hold, the payment failed and the Checkout was Released
- **THEN** it counts as one hold that ended without a purchase

#### Scenario: Another event

- **WHEN** three holds of a fan for the concert on 1 March expired today and the fan starts a checkout for the concert on 2 March
- **THEN** the tickets are held

#### Scenario: Purchase

- **WHEN** a fan bought tickets for the event in one Checkout and two holds expired today
- **THEN** the fan can start another Checkout within the per-account limit
