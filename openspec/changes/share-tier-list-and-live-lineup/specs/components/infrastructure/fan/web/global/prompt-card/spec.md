## Purpose

The prompt card is the one card at the top of the Timetable and My Artists lists that asks the fan for the next step that makes the app more useful: a guest is asked to sign up, a signed-in fan whose app is not on the home screen is asked to add it. It scrolls with the list, so it never covers a control, and the fan can close it.

## ADDED Requirements

### Requirement: One sign-up prompt on a screen

While the sign-up card is shown, it SHALL be the only prompt to sign up on the screen: no snack, other card or guide moment SHALL offer sign-up or carry a 「Sign Up」 action at the same time. An action that needs an account and leads to sign-up when a guest takes it, such as the concert sheet's 🔔 ticket sale notification button, is not a prompt and stays.

#### Scenario: A guest changes a hype level on My Artists
- **WHEN** a guest who sees the sign-up card on My Artists sets an artist to Away
- **THEN** no snack with a 「Sign Up」 action appears, and the card is the one prompt to sign up on the screen

#### Scenario: The concert sheet's notification button
- **WHEN** a guest who sees the sign-up card on the Timetable opens a concert sheet and presses 🔔
- **THEN** sign-up starts, as the concert sheet states
