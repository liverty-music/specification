## MODIFIED Requirements

### Requirement: SendPasskeyRegistrationLink emails a single-use link to a verified address

SendPasskeyRegistrationLink SHALL send one email to the User's verified email, in the User's preferred language (Japanese when none), with a link that opens the hosted login and registers a new passkey for that identity without signing in first. The link SHALL stop working 1 hour after it is sent, and once a registration has been started with it. Passkeys the identity already has SHALL stay registered.

#### Scenario: Verified address

- **WHEN** SendPasskeyRegistrationLink runs for a User whose verified email is `fan@example.com`
- **THEN** one email with a registration link reaches `fan@example.com`

#### Scenario: Link opened on a new device

- **WHEN** the person opens the link on a phone within 1 hour and confirms the new passkey
- **THEN** the identity has one more passkey, created on that phone, and its earlier passkeys are unchanged

#### Scenario: Link older than 1 hour

- **WHEN** the person opens the link 61 minutes after it was sent
- **THEN** no passkey is registered and the hosted login says the link is no longer valid

#### Scenario: Link used twice

- **WHEN** a registration was started with the link and the link is opened again
- **THEN** no passkey is registered with it

### Requirement: SendPasskeyRegistrationLink fails when it cannot send a link

SendPasskeyRegistrationLink SHALL fail with FailedPrecondition and send nothing when the User's email is not verified, with NotFound when the identity no longer exists, with Unavailable when the identity provider cannot be reached or the email cannot be handed to the mail service, and with Internal on any other failure to send.

#### Scenario: Unverified address

- **WHEN** the User's email is not verified
- **THEN** SendPasskeyRegistrationLink fails with FailedPrecondition and no email is sent

#### Scenario: Identity removed

- **WHEN** the User's identity no longer exists
- **THEN** SendPasskeyRegistrationLink fails with NotFound
