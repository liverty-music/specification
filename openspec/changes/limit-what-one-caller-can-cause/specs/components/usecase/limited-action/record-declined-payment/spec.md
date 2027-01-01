## Purpose

LimitedActionUseCase.RecordDeclinedPayment counts a card that was declined for the User who tried it, and ends the payment once the User's limit on payments is used up.

## ADDED Requirements

### Requirement: A declined card counts as a payment attempt

RecordDeclinedPayment SHALL take a payment that a User started and whose card was declined, and record a PaymentAttempt for that User (LimitedAction.Record) with the limit of 20 in 24 hours that starting a payment has.

#### Scenario: One declined card

- **WHEN** a User started one payment today and its card is declined
- **THEN** two PaymentAttempts are counted for the User and the payment can be tried with another card

### Requirement: A payment on which the limit is used up is ended

When that PaymentAttempt does not fit, or LimitedAction.Record returns that no more fit, RecordDeclinedPayment SHALL end the payment: a CardAuthorization with CardAuthorization.Release, and a subscription with FollowPlan.EndPendingSubscription. A payment that was charged or has ended meanwhile SHALL count as done. An end that fails with Unavailable SHALL be tried again.

#### Scenario: Twentieth attempt

- **WHEN** a card for a CardAuthorization is declined and it is the User's twentieth PaymentAttempt in 24 hours
- **THEN** the CardAuthorization is Released and no other card can be tried on it

#### Scenario: Another payment left open

- **WHEN** the limit is used up and a card is declined on a second payment the User started earlier
- **THEN** that payment is ended too

#### Scenario: First payment of a plan

- **WHEN** the limit is used up by a declined card for the first payment of Hall
- **THEN** the waiting subscription is ended and the fan stays on LiveHouse

### Requirement: A renewal of a paid plan is not counted

RecordDeclinedPayment SHALL count nothing and end nothing for a payment of a subscription that was paid before, because the payment provider tries a renewal without the fan.

#### Scenario: Renewal declined

- **WHEN** the card of an Arena fan is declined at the renewal
- **THEN** no PaymentAttempt is counted and the subscription stays
