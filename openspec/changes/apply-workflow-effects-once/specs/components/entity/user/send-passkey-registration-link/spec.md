# Spec Delta

## MODIFIED Requirements

### Requirement: SendPasskeyRegistrationLink emails a single-use link to a verified address

SendPasskeyRegistrationLink SHALL send one email to the address the User's identity has verified, in the User's preferred language (Japanese when none), with a link that opens the hosted login and registers a new passkey for that identity without signing in first. The link SHALL stop working 1 hour after it is sent, and once a registration has been started with it. The email SHALL say that it was requested from the Liverty Music sign-in help and can be ignored when the recipient did not request it. Passkeys the identity already has SHALL stay registered. It SHALL fail with FailedPrecondition and send nothing when the identity's address is not verified, with NotFound when the identity no longer exists, and with Internal on any other failure to send. SendPasskeyRegistrationLink SHALL take a delivery key and send the email through EmailDelivery.SendOnce with it, so calls with the same key send one email. It SHALL issue the link only when SendOnce sends, so a call that sends nothing leaves the link already sent working. It SHALL fail with Unavailable, not Internal, when SendOnce fails with Unavailable.

#### Scenario: Verified address

- **WHEN** SendPasskeyRegistrationLink runs for a User whose identity has the verified address `fan@example.com`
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

#### Scenario: Unverified address

- **WHEN** the identity's address is not verified
- **THEN** SendPasskeyRegistrationLink fails with FailedPrecondition and no email is sent

#### Scenario: Identity removed

- **WHEN** the User's identity no longer exists
- **THEN** SendPasskeyRegistrationLink fails with NotFound

#### Scenario: Called again with the same delivery key
- **WHEN** SendPasskeyRegistrationLink is called again with the delivery key of an email that was sent
- **THEN** no second email is sent, no new link is issued and the link already sent works

#### Scenario: Earlier send not yet known
- **WHEN** SendPasskeyRegistrationLink is called again with the delivery key while SendOnce does not yet know whether the earlier send succeeded
- **THEN** it fails with Unavailable and sends nothing
