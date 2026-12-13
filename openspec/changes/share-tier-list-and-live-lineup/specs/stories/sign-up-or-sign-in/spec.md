## MODIFIED Requirements

### Requirement: A sign-in from any screen resolves the account with Create

After a sign-in from any screen, when the app remembers no account for the signed-in identity, it SHALL call UserUseCase.Create with the app's current display language as preferred language and, when the guest chose a home, that home, and SHALL remember the returned account for that identity. Create is the one call that both registers a new identity and returns an existing one, so a returning fan is treated the same as a new one. When the guest chose no home, the account is created without one and the app continues to where the sign-up started; the home is asked for later, on the Timetable or My Artists (components/infrastructure/fan/web/global/home-area-selector), never in the sign-up itself. Signing out SHALL forget the remembered account, so the next sign-in resolves it with Create again. After the account is resolved, the guest's follows and hype levels are merged as the story stories/merge-guest-data-on-signup describes.

#### Scenario: New fan signs up after choosing a home

- **WHEN** a guest who chose home JP-13 during onboarding and uses the app in Japanese signs up from the Timetable banner
- **THEN** a new account is created with home JP-13 and preferred language `ja`, and the app uses it from then on

#### Scenario: Sign-up from the concert page without a home

- **WHEN** a guest who never chose a home signs up from a concert page
- **THEN** the account is created without a home and the concert page opens again, with no home-area prompt
- **AND** the next time the fan opens the Timetable or My Artists, the app asks for the home area in the home-area prompt, which cannot be closed

#### Scenario: Returning fan signs in on a new device

- **WHEN** a fan with an account whose language is `en` signs in through the Login link on a device set to Japanese
- **THEN** the app uses the existing account, does not ask for a home area, and its preferred language stays `en`

#### Scenario: Sign out and back in

- **WHEN** a fan signs out and signs in again with the same identity
- **THEN** the app resolves the same account again and shows the fan's own follows

#### Scenario: Guest logs in from the landing page and keeps their follows

- **WHEN** a guest who followed artists as a guest signs in with an existing account through the Log In link on the landing page
- **THEN** the guest's follows are merged into the account as stories/merge-guest-data-on-signup describes, and none of them is discarded before or during the sign-in
