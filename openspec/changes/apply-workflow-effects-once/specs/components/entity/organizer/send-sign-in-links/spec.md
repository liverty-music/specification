# Spec Delta

## MODIFIED Requirements

### Requirement: SendSignInLinks emails one link per Organizer

SendSignInLinks SHALL send one email, in Japanese, to the given address, listing each given Organizer by name with one link to the organizer console that names that Organizer's Organization by its short name (`https://organizer.liverty-music.app/?org=<short name>`). The email SHALL say that it was requested from the organizer console and can be ignored when the recipient did not request it. It SHALL fail with Unavailable when the email cannot be handed to the mail service and with Internal on any other failure. SendSignInLinks SHALL take a delivery key and send the email carrying it, so EmailDelivery.Find can report it.

#### Scenario: Two Organizers

- **WHEN** SendSignInLinks runs for `band@example.com` with the Organizers XX Records and YY Promotion
- **THEN** one email reaches `band@example.com` naming both, each with its own sign-in link

#### Scenario: Mail service unavailable

- **WHEN** the email cannot be handed to the mail service
- **THEN** SendSignInLinks fails with Unavailable

#### Scenario: The email carries the delivery key
- **WHEN** SendSignInLinks sends with a delivery key
- **THEN** EmailDelivery.Find with that key reports the email
