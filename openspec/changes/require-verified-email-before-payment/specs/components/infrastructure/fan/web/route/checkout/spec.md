## ADDED Requirements

### Requirement: The card step needs a verified email

When a fan whose email is not verified reaches the card step, the screen SHALL open the email verification sheet before it authorizes the card, and SHALL go on to the card step once the address is verified. When AuthorizeCard fails with FailedPrecondition, the screen SHALL read the User again and open the sheet when the email is not verified, before it looks for another reason.

#### Scenario: Not verified

- **WHEN** a fan whose email is not verified continues from the personal details and verifies the address in the sheet
- **THEN** the card step opens with the name, phone number and count the fan had given

#### Scenario: Put off

- **WHEN** the fan closes the sheet
- **THEN** the personal details step is shown with what the fan typed, and the hold goes on counting down
