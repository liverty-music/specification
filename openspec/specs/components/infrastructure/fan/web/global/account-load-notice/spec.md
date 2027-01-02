# components/infrastructure/fan/web/global/account-load-notice Specification

## Purpose

Tells a signed-in fan that their account could not be loaded, and how to go on. Without it the app looks as if the fan followed nobody.

## Requirements

### Requirement: A failed account load is shown with a way to try again

While a fan is signed in and the app could neither read nor create their User, the app SHALL show a notice on every screen that says the account could not be loaded and that nothing the fan saved on this device is lost, with an action to try again. The notice SHALL disappear once the User is loaded. When trying again loaded it, the screen SHALL read again what it could not read before.

#### Scenario: Server unreachable after sign-up

- **WHEN** a guest with 5 follows completes sign-up and creating the User fails with Unavailable
- **THEN** the screen that opens shows the notice with the action to try again

#### Scenario: Trying again works

- **WHEN** the fan presses the action and the User is created
- **THEN** the notice disappears, the 5 follows are merged, and the Timetable shows their concerts

#### Scenario: Offline fan with a loaded account

- **WHEN** a fan whose User was loaded earlier in this session goes offline
- **THEN** the notice is not shown

### Requirement: An account that cannot be created leads to support

When creating the User fails with AlreadyExists or FailedPrecondition, trying again cannot help. The notice SHALL then say that the account cannot be used and, in place of the sentence that nothing is lost, that the artists followed on this device stay there after a sign-out. It SHALL offer to sign out and to write to support instead of trying again. Signing out from there SHALL keep the follows saved as a guest; the home area and the display name are removed, as at every sign-out.

#### Scenario: Address of another account

- **WHEN** creating the User fails with AlreadyExists
- **THEN** the notice says that the followed artists stay, offers to sign out and to write to support, and no action to try again

### Requirement: A failed account load is reported once per session

The app SHALL send one `account.load_failed` event when the notice is first shown in a session, with the kind of the error, and SHALL NOT include the fan's email address.

#### Scenario: Three failed tries

- **WHEN** the fan presses the action to try again three times and each fails
- **THEN** one event is sent
