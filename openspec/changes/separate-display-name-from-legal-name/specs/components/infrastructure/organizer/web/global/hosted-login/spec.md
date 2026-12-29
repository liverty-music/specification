## ADDED Requirements

### Requirement: A member's passkey carries the user name and no second name

A passkey registered at an Organization's hosted login SHALL be given the person's user name, `<email> (<short name>)`, as its name and an empty display name, whether it is registered from the invitation, added later or registered from a recovery link. The user name alone tells it apart from the same person's fan passkey.

#### Scenario: Owner sets up a passkey from the invitation
- **WHEN** the invited owner of `xx-records` with the email `rin@example.com` registers a passkey
- **THEN** the passkey's name is `rin@example.com (xx-records)` and its display name is empty

#### Scenario: Fan and owner with the same email
- **WHEN** a person has a fan passkey and an owner passkey of `xx-records`, both for `rin@example.com`
- **THEN** the two passkeys' names are `rin@example.com` and `rin@example.com (xx-records)`
