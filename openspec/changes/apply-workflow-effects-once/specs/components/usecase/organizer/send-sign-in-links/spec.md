# Spec Delta

## MODIFIED Requirements

### Requirement: The owner's Organizers are sent to the owner's mailbox only

SendSignInLinks SHALL take an email address and read the Organizers it owns through Organizer.ListByOwnerEmail. When the list is not empty, it SHALL send their sign-in links through Organizer.SendSignInLinks. When the list is empty, it SHALL send nothing. In both cases it SHALL succeed in the same way, so the caller cannot tell whether the address owns an Organizer. The call SHALL succeed without waiting for the send, which continues after a stop and sends with the same delivery key each time it runs for one request. A send that fails with Unavailable SHALL be tried again until it succeeds or fails otherwise. A failure to read or to send SHALL be logged and SHALL NOT fail the call.

#### Scenario: Owner asks for links

- **WHEN** SendSignInLinks runs for the owner email of an active Organizer
- **THEN** the email with that Organizer's sign-in link is sent and the call succeeds

#### Scenario: Address that owns nothing

- **WHEN** SendSignInLinks runs for an address that owns no active Organizer
- **THEN** no email is sent and the call succeeds exactly as for an owner

#### Scenario: Mail service unavailable

- **WHEN** Organizer.SendSignInLinks fails with Internal
- **THEN** the call still succeeds and the failure is logged

#### Scenario: Stopped while sending
- **WHEN** the process stops after the request was accepted and before the email was sent, and starts again
- **THEN** the owner receives one email

#### Scenario: Send not yet known
- **WHEN** Organizer.SendSignInLinks fails with Unavailable
- **THEN** the send is tried again and the owner receives one email
