## MODIFIED Requirements

### Requirement: A guest's request for ticket sale notifications survives sign-up

When a guest presses the ticket sale notification button on a concert's detail sheet, chooses Sign Up in the dialog that opens, signs up and the account is resolved, the app SHALL set Tracking for that event through TicketJourneyUseCase.SetStatus, as the fan's own choice, and SHALL open that concert's detail sheet. The Timetable SHALL then show the event with the Tracking badge, and the fan SHALL receive the ticket sale reminders of the series like any tracking fan. When the guest leaves sign-up without finishing it, nothing SHALL be set, and a later sign-up started elsewhere SHALL NOT track the event.

#### Scenario: Guest signs up from the notification button

- **WHEN** a guest presses 「🔔 チケット販売の通知を受け取る」 on ヨルシカ's 20 December concert, chooses 「Sign Up」 and completes sign-up
- **THEN** the fan's journey for that event is Tracking, the concert's detail sheet is open, and its card on the Timetable shows 🔔

#### Scenario: Sign-up abandoned

- **WHEN** a guest presses the button, chooses 「Sign Up」, leaves hosted login without signing up, and later signs up from the Timetable's prompt card
- **THEN** the fan has no journey for that event

#### Scenario: Guest chooses later
- **WHEN** a guest presses the button and chooses 「あとで」
- **THEN** no sign-up starts and, after a later sign-up from the Timetable's prompt card, the fan has no journey for that event
