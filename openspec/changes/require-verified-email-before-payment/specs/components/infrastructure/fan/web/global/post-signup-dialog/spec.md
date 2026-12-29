## ADDED Requirements

### Requirement: The email verification sheet comes before the post-signup sequence

While the email verification sheet is open after a sign-up, the Timetable SHALL show no home-area prompt, celebration overlay, concert detail sheet or post-signup dialog. Once the sheet closes, verified or put off, they SHALL follow in the order the other requirements state.

#### Scenario: Sign-up on the Timetable

- **WHEN** a guest signs up from the Timetable and taps 「あとで」 in the email verification sheet
- **THEN** the home-area prompt opens when the fan has no home area, then the celebration overlay, then the post-signup dialog

#### Scenario: Sheet still open

- **WHEN** the email verification sheet is open after sign-up
- **THEN** no other sheet, prompt or overlay is shown with it
