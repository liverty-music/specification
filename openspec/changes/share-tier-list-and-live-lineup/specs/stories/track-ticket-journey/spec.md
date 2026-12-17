## ADDED Requirements

### Requirement: Tearing a ticket starts tracking it

When a signed-in fan tears a concert's ticket on the screen for picking concerts (components/infrastructure/fan/web/route/timetable "Picking concerts by tearing their tickets"), the app SHALL set Tracking for that event through TicketJourneyUseCase.SetStatus, so the fan hears about its ticket sale as one who pressed the ticket sale notification button, and every screen SHALL show Tracking for it. The screen offers only events without a journey, so no journey is replaced. Taking the stub back SHALL remove that journey.

#### Scenario: A torn ticket is tracked everywhere
- **WHEN** a signed-in fan with no journey for an event tears its ticket
- **THEN** the event has a journey at Tracking, and the Timetable and the concert's detail sheet show it

#### Scenario: The stub is taken back
- **WHEN** the fan taps the stub they just tore
- **THEN** the event has no journey again

## MODIFIED Requirements

### Requirement: Adding a concert to the calendar starts tracking it

When a signed-in fan with no journey for an event adds its concert to their calendar from the concert sheet, TicketJourneyUseCase.InferTracking SHALL record Tracking for the event as an inference, every screen SHALL show Tracking for it, and the fan SHALL be able to undo it from the snack shown when they come back to the app. A journey the fan or the platform already recorded SHALL never be changed by a calendar add. A calendar add SHALL be the only action the app infers Tracking from: otherwise Tracking is recorded only when the fan chooses it (the ticket sale notification button, or tearing a ticket), and opening a notification or a detail sheet SHALL record no journey.

#### Scenario: Calendar add starts tracking and the fan hears about the sale

- **WHEN** a signed-in fan with no journey for an event adds it to their calendar, and later a ticket sale for the event's series is found that has not opened
- **THEN** the fan's journey for the event is Tracking, and the fan is told about the sale as for any Tracking journey

#### Scenario: Undo removes the inferred journey

- **WHEN** the fan presses 「取り消す」 on the snack after coming back from the calendar
- **THEN** the event has no journey on any screen

#### Scenario: Existing journey kept

- **WHEN** a fan whose journey for the event is Paid adds it to their calendar
- **THEN** the journey stays Paid

#### Scenario: Opening a new-concert push changes no journey

- **WHEN** the fan opens a new-concert push notification and the detail sheet of the earliest concert opens
- **THEN** no journey is recorded for any concert in the notification
