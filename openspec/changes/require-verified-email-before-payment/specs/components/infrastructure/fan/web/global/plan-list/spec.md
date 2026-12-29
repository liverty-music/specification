## ADDED Requirements

### Requirement: A first paid tier needs a verified email

When a LIVE HOUSE fan whose email is not verified chooses HALL or ARENA, the list SHALL open the email verification sheet before the payment confirmation sheet, and open the payment confirmation sheet for the chosen tier once the address is verified. When the server refuses the request to pay with FailedPrecondition, the list SHALL read the User again and open the email verification sheet when the email is not verified.

#### Scenario: Not verified

- **WHEN** a LIVE HOUSE fan whose email is not verified chooses HALL and verifies the address in the sheet
- **THEN** the payment confirmation sheet for HALL opens

#### Scenario: Put off

- **WHEN** the fan closes the email verification sheet
- **THEN** the plan list is shown as before and no payment sheet opens
