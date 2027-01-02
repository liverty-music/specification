## MODIFIED Requirements

### Requirement: After deletion the fan leaves signed out

When UserService.Delete succeeds, the app SHALL clear the fan's sign-in session, stop identifying the fan to analytics on this device, and show a screen saying the account was deleted, from which the fan can go to the Welcome screen. When it fails with FailedPrecondition, the screen SHALL read the blockers again and show them.

#### Scenario: Deletion succeeds

- **WHEN** UserService.Delete succeeds
- **THEN** the fan is signed out, the deleted-account message is shown, and later analytics events on this device are not tied to the deleted account

#### Scenario: Ticket bought in another tab

- **WHEN** UserService.Delete fails with FailedPrecondition because the fan bought a ticket elsewhere meanwhile
- **THEN** the screen lists the new blocker and offers no delete control

## ADDED Requirements

### Requirement: A failed deletion is told and asked for again by the fan

When UserService.Delete fails for another reason than FailedPrecondition, the screen SHALL say that the account could not be deleted and why, offer the delete control again and keep the fan signed in. The app SHALL NOT start a deletion again by itself.

#### Scenario: Deletion fails

- **WHEN** UserService.Delete fails with Unavailable and the connection then returns
- **THEN** the screen says that the account could not be deleted and why, offers the delete control, and asks for no fresh sign-in until the fan uses it
