## MODIFIED Requirements

### Requirement: An admin finds a fan by email

The Users screen SHALL offer one email address field. Submitting it SHALL call UserService.GetByEmail and show the returned User's email address, display name, id and deletion blockers, each with its count; a User without a display name SHALL show 「—」 in its place. An unregistered address SHALL show that no account has that address; any other failure SHALL be shown with its error. The screen SHALL list no Users other than the one found.

#### Scenario: Registered fan

- **WHEN** the admin submits `fan@example.com` and a fan has that address
- **THEN** the screen shows `fan@example.com`, that fan's display name, id and their blockers

#### Scenario: Unregistered address

- **WHEN** UserService.GetByEmail fails with NotFound
- **THEN** the screen says no account has that address and offers no Delete control

### Requirement: Delete is offered only without blockers and asks for confirmation

The screen SHALL offer Delete only when the found User has no blocker. Activating Delete SHALL open a modal confirmation dialog that names the User by email address, the only name no two Users share, and says the account is removed permanently while order and ticket records remain. The Cancel control SHALL receive initial focus; Cancel and Escape SHALL close the dialog without deleting.

#### Scenario: Fan with an upcoming ticket

- **WHEN** the found User has an Upcoming ticket blocker
- **THEN** the screen shows the blocker and offers no Delete control

#### Scenario: Admin cancels

- **WHEN** the admin activates Delete and then presses Escape
- **THEN** the dialog closes and UserService.Delete is not called
