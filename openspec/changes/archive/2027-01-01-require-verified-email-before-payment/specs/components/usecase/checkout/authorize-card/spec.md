## ADDED Requirements

### Requirement: AuthorizeCard needs a verified email

AuthorizeCard SHALL read the fan (User.Get) and fail with FailedPrecondition when the fan's email is not verified, before the fan's personal details are stored or a card authorization is opened, because emails about the payment go to that address.

#### Scenario: Email not verified

- **WHEN** a fan authorizes their card for their holding Checkout and their email is not verified
- **THEN** AuthorizeCard fails with FailedPrecondition, the User is unchanged, the hold continues and no card authorization is opened
