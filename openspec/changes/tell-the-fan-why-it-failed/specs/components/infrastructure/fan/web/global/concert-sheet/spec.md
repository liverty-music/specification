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

### Requirement: Following from the concert sheet at a limit

A fan who already follows as many artists as the plan allows SHALL get the follow-limit sheet instead of a follow. When the daily cap of 50 new follows refuses it, the sheet says beside the button 「今日フォローできるのは50組までです。明日またお試しください。」 In both cases the button reads 「Follow」.

#### Scenario: Fan at the limit taps Follow

- **WHEN** a fan at the plan limit taps 「Follow」
- **THEN** the button still reads 「Follow」 and the follow-limit sheet opens

#### Scenario: Daily cap reached

- **WHEN** the server refuses the follow for the daily cap
- **THEN** the button reads 「Follow」 again and the sheet says beside it that the daily cap is reached
