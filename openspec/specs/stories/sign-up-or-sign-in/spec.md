# Sign up or sign in

## Purpose

Defines user authentication behavior: sign up / sign in, session restoration on cold start, and the server-side session monitoring policy.

```mermaid
eventmodeling
tf 01 ui Fan_HostedLogin
tf 02 ui Fan_CodeScreen
tf 03 rmo UserUseCase_Get
tf 04 cmd UserUseCase_Create
tf 05 evt User_Created
```

## Requirements

### Requirement: A sign-in from any screen resolves the account

After a sign-in from any screen, when the app remembers no account for the signed-in identity, it SHALL read the account of that identity (UserUseCase.Get) and, only when there is none, call UserUseCase.Create with the app's current display language as preferred language and, when the guest chose a home, that home, and SHALL remember the account for that identity. A returning fan's account is used unchanged, also when Create finds it registered meanwhile.

#### Scenario: New fan signs up after choosing a home

- **WHEN** a guest who chose home JP-13 during onboarding and uses the app in Japanese signs up from the sign-up quest ticket on the Timetable
- **THEN** a new account is created with home JP-13 and preferred language `ja`, and the app uses it from then on

#### Scenario: Returning fan signs in on a new device

- **WHEN** a fan with an account whose language is `en` signs in through the Login link on a device set to Japanese
- **THEN** the app uses the existing account, does not ask for a home area, and its preferred language stays `en`

### Requirement: An account without a home asks for it later on the Timetable

When the guest chose no home, the account SHALL be created without a home and the app SHALL continue to where the sign-up started; the home is asked for later, on the Timetable (components/infrastructure/fan/web/global/home-area-selector), never in the sign-up itself.

#### Scenario: Sign-up from the concert page without a home

- **WHEN** a guest who never chose a home signs up from a concert page
- **THEN** the account is created without a home and the concert page opens again, with no home-area prompt
- **AND** the next time the fan opens the Timetable, the app asks for the home area in the home-area prompt, which cannot be closed

### Requirement: Signing out forgets the remembered account

Signing out SHALL forget the remembered account, so the next sign-in resolves it again.

#### Scenario: Sign out and back in

- **WHEN** a fan signs out and signs in again with the same identity
- **THEN** the app resolves the same account again and shows the fan's own follows

### Requirement: Guest follows and hype levels are merged after the account is resolved

After the account of a sign-in from any screen is resolved, the guest's follows and hype levels SHALL be merged as the story stories/merge-guest-data-on-signup describes.

#### Scenario: Guest logs in from the landing page and keeps their follows

- **WHEN** a guest who followed artists as a guest signs in with an existing account through the Log In link on the landing page
- **THEN** the guest's follows are merged into the account as stories/merge-guest-data-on-signup describes, and none of them is discarded before or during the sign-in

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

### Requirement: An event started before analytics loaded is sent on the return

When the analytics library has not loaded by the time the fan app sends a person to hosted login to sign up or to sign in, the usage analytics event of that start SHALL be kept on the device and sent when the person comes back to the fan app, with the time it was started. The event SHALL obey the analytics opt-out.

#### Scenario: Started before analytics loaded
- **WHEN** a visitor taps `[Log In]` before the analytics library has loaded, and comes back signed in
- **THEN** one sign-in event is sent on the return, with the time of the tap

### Requirement: Sign-up and sign-in start only from a control the person chooses

The system SHALL provide Passkey authentication through hosted login. Sign-up and sign-in SHALL start only from a control the person chooses, and never from a forced step or a modal that cannot be closed.

#### Scenario: No forced sign-up

- **WHEN** a guest follows artists, chooses a home area and opens the Timetable
- **THEN** no sign-up starts and no modal that cannot be closed appears

### Requirement: The controls that start sign-up

Sign-up SHALL start only from the Sign Up of the sign-up quest ticket on the Timetable and of the prompt card on My Artists, a Concert page, the 「Sign Up」 of the dialog that a guest's press on the ticket sale notification button in the concert sheet opens, the 「Sign Up」 of the out-of-range notice in a guest's concert sheet, the follow-limit sheet, the Plan screen, and Settings.

#### Scenario: Sign-up from the ticket sale notification button

- **WHEN** a guest presses the ticket sale notification button in a concert sheet
- **THEN** a dialog says an account is needed, and no sign-up starts until the guest presses its 「Sign Up」
- **WHEN** the guest presses 「あとで」
- **THEN** the dialog closes and the concert sheet stays open

### Requirement: The controls that start sign-in

Sign-in SHALL start only from the Log In link on the landing page, the Plan screen, Settings and the account status control.

#### Scenario: Initiate Login from Landing Page

- **WHEN** a person clicks the Log In link on the landing page
- **THEN** the system SHALL redirect the person to hosted login
- **AND** the request SHALL include the correct Client ID and PKCE challenge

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
