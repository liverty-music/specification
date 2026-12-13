## ADDED Requirements

### Requirement: One sign-up prompt on a screen

While the sign-up banner is shown, it SHALL be the only prompt to sign up on the screen: no snack, other banner or guide moment SHALL offer sign-up or carry a 「Sign Up」 action at the same time. An action that needs an account and leads to sign-up when a guest takes it, such as the concert sheet's 🔔 ticket sale notification button, is not a prompt and stays.

#### Scenario: A guest changes a hype level on My Artists
- **WHEN** a guest who sees the sign-up banner on My Artists sets an artist to Away
- **THEN** no snack with a 「Sign Up」 action appears, and the banner is the one prompt to sign up on the screen

#### Scenario: The concert sheet's notification button
- **WHEN** a guest who sees the sign-up banner on the Timetable opens a concert sheet and presses 🔔
- **THEN** sign-up starts, as the concert sheet states
