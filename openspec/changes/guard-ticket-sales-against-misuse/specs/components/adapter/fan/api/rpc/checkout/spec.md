## ADDED Requirements

### Requirement: The limit on holds reaches the fan with its retry time

When CheckoutUseCase.Start fails because of the limit on holds that ended without a purchase, Start SHALL fail with FailedPrecondition carrying the retry time as an error detail. Its other FailedPrecondition failures SHALL carry no such detail.

#### Scenario: Fourth hold

- **WHEN** a fan whose three holds for the event expired today calls Start
- **THEN** it fails with FailedPrecondition and carries the time from which the fan can start again

#### Scenario: Sale ended

- **WHEN** a fan calls Start after the sale's end time
- **THEN** it fails with FailedPrecondition without a retry time
