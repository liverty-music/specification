## ADDED Requirements

### Requirement: Sign-up asks for the email address only

The hosted login's sign-up page SHALL ask for the email address and for no name. The identity it creates SHALL hold no name the person gave.

#### Scenario: One field
- **WHEN** a person opens the sign-up page from the fan app
- **THEN** the page has one field, the email address, and no field for a first name, a last name or any other name

#### Scenario: Identity without a name
- **WHEN** the person enters `fan@example.com` and continues
- **THEN** their identity is created with no name of theirs, and the sign-up goes on with the code sent to that address

#### Scenario: Account named by its email
- **WHEN** the fan who signed up with `fan@example.com` sees their account on a page of the hosted login, such as the account list
- **THEN** the account is named `fan@example.com`, and no other name is shown for it

### Requirement: A passkey carries the email and no second name

A passkey registered at the hosted login SHALL be given the person's sign-in name as its name and an empty display name, whether it is registered at sign-up, added later or registered from a recovery link.

#### Scenario: Passkey of a new fan
- **WHEN** `fan@example.com` registers a passkey at sign-up
- **THEN** the passkey's name is `fan@example.com` and its display name is empty

#### Scenario: Fan with a display name
- **WHEN** a fan whose display name is `りん` adds a passkey
- **THEN** the passkey does not contain `りん`

### Requirement: The sign-in field asks for the email address

The hosted login's sign-in screen SHALL label its one input as the email address, in Japanese and in English.

#### Scenario: Sign-in field asks for the email address
- **WHEN** a fan opens the sign-in screen from the fan app
- **THEN** the input is labelled メールアドレス in Japanese and Email in English, and no page text calls it a login name

## MODIFIED Requirements

### Requirement: The hosted login offers no way to set a password

No page of the hosted login SHALL let a person set a password on an identity: not on sign-up, when choosing a credential, through a reset code or by changing a password. A page that would do so SHALL show the not-found page, reached by a link or by its address, and a request that reaches the hosted login's server without those pages SHALL be refused. An identity that already has a password SHALL still sign in with it.

#### Scenario: Sign-up offers only a passkey

- **WHEN** a person opens the hosted login's sign-up page from the fan app and fills in their email
- **THEN** the page offers no Password choice, and continuing takes them to the code screen and, after the right code, to passkey registration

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

### Requirement: A passkey sign-in keeps the passkey's name current

After a fan signed in with a passkey, the hosted login SHALL give the browser the current sign-in name of that identity and an empty display name, so the device's password manager shows the sign-in name alone on the fan's passkeys. Where the browser or the password manager does not support this, the sign-in SHALL go on as before, without an error.

#### Scenario: Name after a change

- **WHEN** a fan who changed `fan@example.com` to `new@example.com` signs in with `new@example.com` and their passkey in a browser that supports it
- **THEN** the password manager shows the passkey under `new@example.com`

#### Scenario: Browser without support

- **WHEN** the browser cannot rename passkeys
- **THEN** the fan signs in and returns to the app as usual

#### Scenario: Passkey from before

- **WHEN** a fan whose passkey still has a second name from an earlier sign-up signs in with it in a browser that supports it
- **THEN** the passkey has no second name any more

### Requirement: An unfinished sign-up goes on with the same address

Typing an address to sign up whose identity has no passkey and no password SHALL go on with that identity in the language of this sign-up: a new code is sent and the code screen opens, on any device and whoever typed the address first. A name the identity still holds from an earlier sign-up SHALL be removed. An address whose identity can already sign in SHALL be refused as before, and no code SHALL be sent to it.

#### Scenario: Left before the code

- **WHEN** a fan typed `fan@example.com`, left the hosted login, and types the same address to sign up a week later on another device
- **THEN** a new code is sent, and with it the fan registers a passkey and is signed in

#### Scenario: Left after the code

- **WHEN** a fan typed the right code, closed the passkey prompt, and signs up again with the same address
- **THEN** a new code is sent and the sign-up goes on

#### Scenario: Somebody else typed the address first

- **WHEN** a stranger typed `fan@example.com` by mistake and left, and the person it belongs to signs up with it
- **THEN** that person gets the code and the account, and the stranger's browser cannot register a passkey for it

#### Scenario: Name from an earlier sign-up

- **WHEN** a sign-up for `fan@example.com` was left when the page still asked for a name, with `山田 花子` typed, and somebody signs up with that address now
- **THEN** the identity no longer holds `山田 花子`

#### Scenario: Address already in use

- **WHEN** a person types an address whose fan has a passkey
- **THEN** the sign-up is refused and no code is sent
