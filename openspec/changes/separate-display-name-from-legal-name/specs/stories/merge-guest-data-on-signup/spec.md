## ADDED Requirements

### Requirement: A guest's display name moves to the new account

When a guest signs up, the display name kept on the device SHALL be given to the user-create call, and SHALL be removed from the device once the account exists. When the guest signs in to an account that already exists, that account SHALL stay as it is and the guest's display name SHALL be removed from the device. A kept value that breaks the User's display name rule SHALL count as none, so that it never stops a sign-up.

#### Scenario: Sign-up
- **WHEN** a guest with the display name `りん` signs up
- **THEN** the new account has the display name `りん`, and the device keeps none

#### Scenario: Sign-in to an existing account
- **WHEN** a guest with the display name `りん` signs in to an account whose display name is `Rin`
- **THEN** the account's display name stays `Rin`, and the device keeps none

#### Scenario: Unusable value on the device
- **WHEN** the value kept on the device has 21 characters and the guest signs up
- **THEN** the account is created without a display name
