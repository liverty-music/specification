## RENAMED Requirements

- FROM: `### Requirement: A sign-in from any screen resolves the account with Create`
- TO: `### Requirement: A sign-in from any screen resolves the account`

## MODIFIED Requirements

### Requirement: A sign-in from any screen resolves the account

After a sign-in from any screen, when the app remembers no account for the signed-in identity, it SHALL read the account of that identity (UserUseCase.Get) and, only when there is none, call UserUseCase.Create with the app's current display language as preferred language and, when the guest chose a home, that home, and SHALL remember the account for that identity. A returning fan's account is used unchanged, also when Create finds it registered meanwhile.

#### Scenario: New fan signs up after choosing a home

- **WHEN** a guest who chose home JP-13 during onboarding and uses the app in Japanese signs up from the Timetable's sign-up card
- **THEN** a new account is created with home JP-13 and preferred language `ja`, and the app uses it from then on

#### Scenario: Returning fan signs in on a new device

- **WHEN** a fan with an account whose language is `en` signs in through the Login link on a device set to Japanese
- **THEN** the app uses the existing account, does not ask for a home area, and its preferred language stays `en`

### Requirement: Signing out forgets the remembered account

Signing out SHALL forget the remembered account, so the next sign-in resolves it again.

#### Scenario: Sign out and back in

- **WHEN** a fan signs out and signs in again with the same identity
- **THEN** the app resolves the same account again and shows the fan's own follows

### Requirement: The app resolves the account and opens a screen after hosted login

After hosted login returns to `/auth/callback`, the app SHALL resolve the account as "A sign-in from any screen resolves the account" states and SHALL then open the screen the person started from when that screen asked to be returned to, and the Timetable otherwise.

#### Scenario: Sign-up from the Timetable's prompt card

- **WHEN** a guest presses Sign Up on the Timetable's prompt card and completes sign-up
- **THEN** the account is resolved and the Timetable opens

#### Scenario: Sign-up from a concert page returns to it

- **WHEN** a guest starts sign-up from a Concert page and completes it
- **THEN** the account is resolved and the same Concert page opens

#### Scenario: Registration Callback API Failure

- **WHEN** the `Create` RPC call fails during the registration callback, including `ALREADY_EXISTS` because the email belongs to another identity and `FAILED_PRECONDITION` because the identity's account was removed
- **THEN** the system SHALL log the error
- **AND** the system SHALL still complete the authentication flow (user can use the app)
- **AND** the app SHALL call `Create` again on a later start, which creates the local user record once nothing prevents it, and never for the identity of a removed account

#### Scenario: Registration Callback for an already registered identity

- **WHEN** the signed-in identity already has an account
- **THEN** `Get` returns that account, `Create` is not called, and the account is used unchanged

#### Scenario: Account registered while the callback runs

- **WHEN** `Get` finds no account, and another device registers the identity before `Create` is called
- **THEN** `Create` returns the registered account, which is used unchanged
