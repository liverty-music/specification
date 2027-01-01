## ADDED Requirements

### Requirement: AuthorizeCard needs a verified email

AuthorizeCard SHALL read the fan (User.Get) and fail with FailedPrecondition when the fan's email is not verified, before the fan's personal details are stored or a card authorization is opened, because emails about the payment go to that address. For a verified fan it SHALL store the given full name and phone number on the User (User.UpdatePersonalDetails) before it opens the card authorization.

#### Scenario: Email not verified

- **WHEN** a fan asks to apply for a sold-out stock whose resale is open and their email is not verified
- **THEN** AuthorizeCard fails with FailedPrecondition, the User is unchanged and no card authorization is opened

#### Scenario: Identity details kept

- **WHEN** a verified fan's application passes every check
- **THEN** the User has the given full name and phone number when the card authorization is opened
