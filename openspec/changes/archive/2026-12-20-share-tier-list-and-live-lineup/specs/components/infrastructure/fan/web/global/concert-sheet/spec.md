## MODIFIED Requirements

### Requirement: The ticket sale notification button's guide moment

When the concert sheet opens for a concert the fan has no status for, and the fan has no journey for any event (a guest never has one), the sheet SHALL show a guide moment on the ticket sale notification button: the button glows and swings like a bell, and the line 「気になるライブは見逃しNG！」 (EN "Don't miss the concerts you care about!") is shown on the tutorial screen over the open sheet, with the button as its target (global/guide-moment). Pressing the button SHALL end the moment and count as using it. The concert sheet on Welcome SHALL show no guide moment.

#### Scenario: First concert a guest opens
- **WHEN** a guest opens a concert's detail sheet from the Timetable for the first time on this device
- **THEN** the screen is dimmed except the 🔔 button, which glows, and 「気になるライブは見逃しNG！」 is shown on the tutorial screen

#### Scenario: Concert already tracked
- **WHEN** a signed-in fan opens the sheet of a concert whose status is Tracking
- **THEN** no guide moment is shown in the sheet

#### Scenario: Fan who tracks other concerts
- **WHEN** a signed-in fan who has a journey for another event opens a concert with no status on a new device
- **THEN** no guide moment is shown in the sheet
