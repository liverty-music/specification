## ADDED Requirements

### Requirement: The merge starts when the account is first loaded

The guest's follows SHALL be merged when the User is first loaded after the sign-in, whichever part of the app loaded it, so a failed load right after hosted login only delays the merge. The guest's home area and display name SHALL be kept until then.

#### Scenario: Account loaded at the second try

- **WHEN** a guest with 5 follows signs up, loading the User fails right after hosted login and works a minute later
- **THEN** the 5 follows are merged then, without a new start of the app

#### Scenario: Loaded again later

- **WHEN** the User is read again later in the session
- **THEN** no second merge starts

### Requirement: Tabs of one guest keep each other's follows

A change of a guest's follows in one tab SHALL keep the follows and hype levels saved by other tabs since that tab was opened, and every open tab SHALL show them.

#### Scenario: Two tabs follow

- **WHEN** a guest opens the app in two tabs, follows artist A in the first and artist B in the second
- **THEN** both follows are saved and both tabs show them

#### Scenario: Merged in the meantime

- **WHEN** a guest signs up in one tab, the follows are merged, and an older tab is still open
- **THEN** the older tab does not save the merged follows as a guest's again
