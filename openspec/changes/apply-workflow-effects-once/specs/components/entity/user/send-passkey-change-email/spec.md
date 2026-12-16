# Spec Delta

## MODIFIED Requirements

### Requirement: SendPasskeyChangeEmail tells the user what changed

SendPasskeyChangeEmail SHALL take the User, the kind of change (added or removed) and the passkey's name, and SHALL send one email to the User's email address in the User's preferred language (Japanese when none). The email SHALL state the kind of change, the passkey's name when it is not empty, and the time of the change in Japan time, and SHALL tell the reader to open the "can't sign in" screen and remove unknown passkeys in Settings when they did not make the change. It SHALL fail with InvalidArgument when the User has no email address and with Unavailable when email cannot be sent. SendPasskeyChangeEmail SHALL send the email once per passkey change: a call again for the same passkey change, also after a stop between the send and its record, SHALL send nothing and succeed. While it cannot yet tell whether an earlier call's email was sent, for at most 5 minutes after that call, it SHALL fail with Unavailable; after those 5 minutes, an earlier call's email that the mail service does not report SHALL be sent again. When it cannot ask the mail service, it SHALL fail with Unavailable and send nothing. A call that runs while another is sending the same email SHALL send nothing: it SHALL succeed when the mail service already reports that email and fail with Unavailable otherwise. The mail service reports an email for 45 days; after that an email whose send was not recorded may be sent again.

#### Scenario: Passkey added

- **WHEN** SendPasskeyChangeEmail runs for a User with preferred language `ja`, kind added and the name `Apple iPhone, iOS, Mobile Safari`
- **THEN** one Japanese email reaches the User saying a passkey named `Apple iPhone, iOS, Mobile Safari` was added, when, and what to do if they did not add it

#### Scenario: Passkey removed

- **WHEN** SendPasskeyChangeEmail runs with kind removed and an empty name
- **THEN** one email reaches the User saying a passkey was removed, without a name

#### Scenario: Mail unavailable

- **WHEN** email cannot be sent
- **THEN** SendPasskeyChangeEmail fails with Unavailable

#### Scenario: Called again after the email was sent
- **WHEN** SendPasskeyChangeEmail is called again for the same passkey change after its email was sent
- **THEN** no second email is sent and it succeeds

#### Scenario: Stopped before the send was recorded
- **WHEN** the process stops after the email was accepted and before that is recorded, and SendPasskeyChangeEmail is called again
- **THEN** it finds the email was sent, sends nothing and succeeds

#### Scenario: Outcome not yet known
- **WHEN** SendPasskeyChangeEmail is called again within 5 minutes of a call whose email cannot yet be found
- **THEN** it fails with Unavailable and sends nothing

#### Scenario: The earlier email never arrived
- **WHEN** SendPasskeyChangeEmail is called again more than 5 minutes after a call whose email the mail service does not report
- **THEN** the email is sent

#### Scenario: The mail service cannot be asked
- **WHEN** SendPasskeyChangeEmail is called again after an unrecorded call and the mail service cannot be asked whether it was sent
- **THEN** it fails with Unavailable and sends nothing

#### Scenario: Two calls at once
- **WHEN** SendPasskeyChangeEmail runs while another call is sending the email of the same passkey change and the mail service does not report it yet
- **THEN** it fails with Unavailable and sends nothing
