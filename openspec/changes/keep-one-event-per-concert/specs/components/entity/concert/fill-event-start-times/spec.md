## ADDED Requirements

### Requirement: Only unknown times are filled

FillEventStartTimes SHALL set each given Event's start time and open time only where the Event's value is unknown; a known time SHALL never be overwritten, and an unknown supplied time leaves the Event unchanged. An unknown Event id and the id of an Organizer's Event SHALL be ignored, and an empty request SHALL change nothing. The EventDraft of an Event SHALL never be changed. A filled start time cannot meet another Event's, because an Event whose identifying start time is unknown is the only one at its Venue on its date.

#### Scenario: Unknown start filled
- **WHEN** an Event has no start time and 18:00 is supplied
- **THEN** the Event starts at 18:00

#### Scenario: Known start kept
- **WHEN** an Event starts at 18:00 and 19:00 is supplied
- **THEN** the Event still starts at 18:00

#### Scenario: Repeated fill
- **WHEN** the same fill is applied twice
- **THEN** the second application changes nothing

#### Scenario: Organizer's event
- **WHEN** an Organizer took over a discovered Event without a start time, and 18:00 is supplied for it
- **THEN** FillEventStartTimes succeeds and the Event still has no start time

#### Scenario: Event being prepared
- **WHEN** a discovered Event without a start time has an EventDraft at 18:00, and 18:00 is supplied
- **THEN** fans see the Event start at 18:00 and its EventDraft is unchanged

## REMOVED Requirements

### Requirement: Fill only unknown times

**Reason**: An Event without a start time is now the only one at its Venue on its date, so a filled start time can never meet another Event's.

**Migration**: See "Only unknown times are filled".
