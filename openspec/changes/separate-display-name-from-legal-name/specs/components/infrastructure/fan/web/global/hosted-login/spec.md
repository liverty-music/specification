## ADDED Requirements

### Requirement: Sign-up asks for the email address only

The hosted login's sign-up page SHALL ask for the email address and for no name. The identity it creates SHALL hold no name the person gave.

#### Scenario: One field
- **WHEN** a person opens the sign-up page from the fan app
- **THEN** the page has one field, the email address, and no field for a first name, a last name or any other name

#### Scenario: Continue to the passkey
- **WHEN** the person enters `fan@example.com` and continues
- **THEN** their identity is created and passkey registration follows

### Requirement: A passkey carries the email and no second name

A passkey registered at the hosted login SHALL be given the person's sign-in name as its name and an empty display name, whether it is registered at sign-up, added later or registered from a recovery link.

#### Scenario: Passkey of a new fan
- **WHEN** `fan@example.com` registers a passkey at sign-up
- **THEN** the passkey's name is `fan@example.com` and its display name is empty

#### Scenario: Fan with a display name
- **WHEN** a fan whose display name is `りん` adds a passkey
- **THEN** the passkey does not contain `りん`

## MODIFIED Requirements

### Requirement: The hosted login offers no way to set a password

No page of the hosted login SHALL let a person set a password on an identity:
not on sign-up, not when choosing which credential to set up, not through a
reset code, and not by changing a password after signing in. A page that
would set a password SHALL instead show the hosted login's not-found page,
whether it is reached by a link or by typing its address. A request that
reaches the hosted login's server without going through those pages SHALL be
refused in the same way, so no request to the hosted login sets a password.
An identity that already has a password SHALL still sign in with it.

#### Scenario: Sign-up offers only a passkey

- **WHEN** a person opens the hosted login's sign-up page from the fan app and fills in their email
- **THEN** the page offers no Password choice, and continuing takes them to passkey registration

#### Scenario: Choosing a credential to set up offers no password

- **WHEN** the hosted login asks a person which credential to set up for their identity
- **THEN** Passkey is offered and Password is not

#### Scenario: Password pages opened by address

- **WHEN** a person opens the sign-up password step, the set-password page or the change-password page by typing its address, with or without a reset code
- **THEN** the hosted login shows its not-found page and no password is set

#### Scenario: Password sent to the hosted login without its pages

- **WHEN** a request carrying a new password is sent to the hosted login's server directly, for sign-up, a reset code or a signed-in session, without opening any of its pages
- **THEN** the hosted login refuses it and no password is set

#### Scenario: No password reset on the password page

- **WHEN** a person reaches the hosted login's password page
- **THEN** it offers no way to request a password reset

#### Scenario: Existing password still signs in

- **WHEN** an automated end-to-end test fan signs in with their email and password
- **THEN** sign-in succeeds as before
