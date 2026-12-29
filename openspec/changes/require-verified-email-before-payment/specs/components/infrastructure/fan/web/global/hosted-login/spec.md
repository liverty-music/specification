## ADDED Requirements

### Requirement: A passkey sign-in keeps the passkey's name current

After a fan signed in with a passkey, the hosted login SHALL give the browser the current sign-in name and display name of that identity, so the device's password manager shows them on the fan's passkeys. Where the browser or the password manager does not support this, the sign-in SHALL go on as before, without an error.

#### Scenario: Name after a change

- **WHEN** a fan who changed `fan@example.com` to `new@example.com` signs in with `new@example.com` and their passkey in a browser that supports it
- **THEN** the password manager shows the passkey under `new@example.com`

#### Scenario: Browser without support

- **WHEN** the browser cannot rename passkeys
- **THEN** the fan signs in and returns to the app as usual

### Requirement: Only the hosted login may use its passkeys

The hosted login SHALL serve no list of related origins (`/.well-known/webauthn`), so a browser lets no other origin, the fan app included, create, use or rename its passkeys. The identity provider does not check the origin of an assertion, so nothing else would keep another origin out.

#### Scenario: Another origin

- **WHEN** a page of another origin asks the browser for a passkey of the hosted login
- **THEN** the browser refuses it

### Requirement: A changed email becomes the sign-in name

After a fan's email changed, the hosted login SHALL sign the fan in with the new address and their existing passkeys, and the old address SHALL sign nobody in. The device on which the fan changed it SHALL stay signed in.

#### Scenario: Next sign-in

- **WHEN** a fan who changed `fan@example.com` to `new@example.com` signs in with `new@example.com`
- **THEN** they are in the same account with their existing passkey

#### Scenario: Still signed in

- **WHEN** a fan has confirmed a new address in the fan app
- **THEN** the app goes on working without a new sign-in
