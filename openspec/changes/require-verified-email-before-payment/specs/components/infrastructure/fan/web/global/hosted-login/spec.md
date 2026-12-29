## ADDED Requirements

### Requirement: Only the fan app may rename passkeys of the hosted login

The hosted login SHALL let the fan app, in production and on its preview address, tell the browser a passkey's new name. It SHALL let no other site do so.

#### Scenario: Fan app

- **WHEN** the fan app names a changed address for the signed-in fan's passkeys in a browser that supports it
- **THEN** the browser accepts it

#### Scenario: Another site

- **WHEN** another site tries to rename a passkey of the hosted login
- **THEN** the browser refuses it

### Requirement: A changed email becomes the sign-in name

After a fan's email changed, the hosted login SHALL sign the fan in with the new address and their existing passkeys, and the old address SHALL sign nobody in. The device on which the fan changed it SHALL stay signed in.

#### Scenario: Next sign-in

- **WHEN** a fan who changed `fan@example.com` to `new@example.com` signs in with `new@example.com`
- **THEN** they are in the same account with their existing passkey

#### Scenario: Still signed in

- **WHEN** a fan has confirmed a new address in the fan app
- **THEN** the app goes on working without a new sign-in
