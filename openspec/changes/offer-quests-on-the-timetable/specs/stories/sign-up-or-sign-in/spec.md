# Spec Delta

## ADDED Requirements

### Requirement: The app opens a screen after hosted login
After hosted login returns to `/auth/callback`, the app SHALL resolve the account as "A sign-in from any screen resolves the account" states and SHALL then open the screen the person started from when that screen asked to be returned to, and the Timetable otherwise.

#### Scenario: Sign-up from the sign-up quest ticket
- **WHEN** a guest presses Sign Up on the sign-up quest ticket and completes sign-up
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

## MODIFIED Requirements

### Requirement: Each start of sign-up or sign-in is reported

Each time the fan app sends a person to hosted login to sign up or to sign in, from any screen or control, it SHALL send one usage analytics event just before leaving, stating whether sign-up or sign-in was started and the screen or control it was started from. The event SHALL obey the analytics opt-out. Signing in again to manage passkeys, by a person already signed in, is not a start of sign-in.

#### Scenario: Sign-up from the prompt card
- **WHEN** a guest taps Sign Up on the prompt card on My Artists
- **THEN** one event is sent stating sign-up and the My Artists prompt, before the app leaves for hosted login

#### Scenario: Sign-in from the landing page
- **WHEN** a visitor taps `[Log In]` on the landing page
- **THEN** one event is sent stating sign-in and the landing page

#### Scenario: Analytics off
- **WHEN** a person with analytics off starts sign-up from Settings
- **THEN** no event is sent and the app leaves for hosted login as usual

### Requirement: The controls that start sign-up

Sign-up SHALL start only from the Sign Up of the sign-up quest ticket on the Timetable and of the prompt card on My Artists, a Concert page, the 「Sign Up」 of the dialog that a guest's press on the ticket sale notification button in the concert sheet opens, the 「Sign Up」 of the out-of-range notice in a guest's concert sheet, the follow-limit sheet, the Plan screen, and Settings.

#### Scenario: Sign-up from the ticket sale notification button

- **WHEN** a guest presses the ticket sale notification button in a concert sheet
- **THEN** a dialog says an account is needed, and no sign-up starts until the guest presses its 「Sign Up」
- **WHEN** the guest presses 「あとで」
- **THEN** the dialog closes and the concert sheet stays open

## REMOVED Requirements

### Requirement: The app resolves the account and opens a screen after hosted login
**Reason**: Its Timetable scenario named the removed prompt card
**Migration**: Replaced by "The app opens a screen after hosted login"
