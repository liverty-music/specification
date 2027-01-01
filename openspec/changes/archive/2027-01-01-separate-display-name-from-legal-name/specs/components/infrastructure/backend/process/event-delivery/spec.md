## MODIFIED Requirements

### Requirement: An announcement never carries the ticket-face identity details or push credentials

An announcement SHALL NOT carry a User's full name, phone number or display name, nor a PushSubscription's push address or keys. It MAY carry an email address.

#### Scenario: New push subscription announced

- **WHEN** a PushSubscription is announced
- **THEN** the announcement carries its id, its User and its device family, and neither its push address nor its keys

#### Scenario: New user announced

- **WHEN** a User with a full name, a phone number and a display name is announced
- **THEN** the announcement carries the User's id and email address, and none of the full name, the phone number and the display name
