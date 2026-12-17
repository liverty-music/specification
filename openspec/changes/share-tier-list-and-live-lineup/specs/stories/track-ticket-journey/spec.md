## ADDED Requirements

### Requirement: Tearing a ticket starts tracking it

When a signed-in fan tears a concert's ticket on the screen for picking concerts (components/infrastructure/fan/web/route/timetable "Picking concerts by tearing their tickets"), the app SHALL set Tracking for that event through TicketJourneyUseCase.SetStatus, so the fan hears about its ticket sale as one who pressed the ticket sale notification button, and every screen SHALL show Tracking for it. The screen offers only events without a journey, so no journey is replaced. Taking the stub back SHALL remove that journey.

#### Scenario: A torn ticket is tracked everywhere
- **WHEN** a signed-in fan with no journey for an event tears its ticket
- **THEN** the event has a journey at Tracking, and the Timetable and the concert's detail sheet show it

#### Scenario: The stub is taken back
- **WHEN** the fan taps the stub they just tore
- **THEN** the event has no journey again
