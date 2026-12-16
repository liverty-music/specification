# Spec Delta

## MODIFIED Requirements

### Requirement: SendSignInLinks emails one link per Organizer

SendSignInLinks SHALL send one email, in Japanese, to the given address, listing each given Organizer by name with one link to the organizer console that names that Organizer's Organization by its short name (`https://organizer.liverty-music.app/?org=<short name>`). The email SHALL say that it was requested from the organizer console and can be ignored when the recipient did not request it. Any failure to send SHALL fail with Internal. SendSignInLinks SHALL take a delivery key and send the email through EmailDelivery.SendOnce with it, so calls with the same key send one email. It SHALL fail with Unavailable, not Internal, when SendOnce fails with Unavailable.

#### Scenario: Two Organizers

- **WHEN** SendSignInLinks runs for `band@example.com` with the Organizers XX Records and YY Promotion
- **THEN** one email reaches `band@example.com` naming both, each with its own sign-in link

#### Scenario: Mail service unavailable

- **WHEN** the email cannot be handed to the mail service
- **THEN** SendSignInLinks fails with Internal

#### Scenario: Called again with the same delivery key
- **WHEN** SendSignInLinks is called again with the delivery key of an email that was sent
- **THEN** no second email is sent and it succeeds

#### Scenario: Earlier send not yet known
- **WHEN** SendSignInLinks is called again with the delivery key while SendOnce does not yet know whether the earlier send succeeded
- **THEN** it fails with Unavailable and sends nothing
