## MODIFIED Requirements

### Requirement: Ticket Status saving failures and double taps

When saving or removing a journey status fails, the sheet SHALL keep showing the status the fan had before and SHALL tell the failure beside the statuses (`components/infrastructure/fan/web/global/error-messages`). While a change is being saved, further status selections in the sheet SHALL be ignored.

#### Scenario: Saving fails

- **WHEN** a signed-in fan picks Paid for an event whose status is Unpaid and saving fails
- **THEN** the sheet still shows Unpaid, and beside the statuses it says that the status could not be saved and why

#### Scenario: Second tap while saving

- **WHEN** the fan picks Applied and, before it is saved, picks Lost
- **THEN** the second pick is ignored and the sheet shows Applied once the first change is saved

### Requirement: Sign-up from the notification button returns and sets Tracking

After the account is resolved for a guest who started sign-up from the notification button, the app SHALL return to the same concert's detail sheet and set Tracking for the event as the fan's own choice; when that save fails, the sheet shows the button unpressed and tells the failure beside it.

#### Scenario: Back after sign-up

- **WHEN** that guest completes sign-up
- **THEN** the same concert's detail sheet is open and reads 「🔔 チケット販売の通知を受け取り中 ✓」
