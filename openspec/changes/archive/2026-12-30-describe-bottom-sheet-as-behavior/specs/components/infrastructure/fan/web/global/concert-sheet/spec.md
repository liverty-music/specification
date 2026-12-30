## REMOVED Requirements

### Requirement: Concert sheet computes URLs and handles touch dismiss

**Reason**: It names URL properties and a 100 px drag that the sheet does not have.

**Migration**: "The concert sheet links to the map and the calendar"; closing by swipe is global/bottom-sheet.

## ADDED Requirements

### Requirement: The concert sheet links to the map and the calendar

The concert sheet SHALL link to a Google Maps search for the venue and offer to add the concert, to Google Calendar as a two-hour event from its start time, or from 19:00 when it has none.

#### Scenario: The map link

- **WHEN** the sheet shows a concert with a venue name
- **THEN** its map link searches Google Maps for that venue

#### Scenario: The calendar link without a start time

- **WHEN** the sheet shows a concert with no start time
- **THEN** the calendar event runs from 19:00 to 21:00 on the concert's date

#### Scenario: The calendar link

- **WHEN** the sheet shows a concert
- **THEN** its calendar link opens Google Calendar with the concert's date and start time

### Requirement: A fan follows the artist from a concert in the Concerts view

A signed-in fan who opens a concert from the Concerts view, of an artist they do not follow, SHALL get a 「Follow」 button at the right of the artist name, above the date and venue. The sheet opened from the Timetable has none.

#### Scenario: An artist not followed

- **WHEN** the fan opens such a concert from the Concerts view
- **THEN** 「Follow」 is beside the artist name

#### Scenario: Opened from the Timetable

- **WHEN** the fan opens a concert from the Timetable
- **THEN** the sheet has no Follow button

#### Scenario: An artist not yet resolved

- **WHEN** the concert has no resolved artist
- **THEN** there is no button and no error

#### Scenario: A guest

- **WHEN** a guest opens a concert
- **THEN** there is no Follow button and nothing is followed

#### Scenario: An artist already followed

- **WHEN** the fan already follows the artist
- **THEN** there is no Follow button

### Requirement: The Follow button in the concert sheet says whether the follow is saved

The button SHALL read 「Follow」 in both languages, be the header's only filled button, read 「Following」 as soon as it is tapped, and go back to 「Follow」 if the follow cannot be saved. A long artist name wraps and the button keeps its size.

#### Scenario: Following from the sheet

- **WHEN** the fan taps 「Follow」
- **THEN** the artist is followed and the button reads 「Following」

#### Scenario: A long artist name beside the button

- **WHEN** the name does not fit on one line on a 320 px screen
- **THEN** it wraps and the button keeps its size at the right

### Requirement: Following from the concert sheet at a limit

A fan who already follows as many artists as the plan allows SHALL get the follow-limit sheet instead of a follow. When the daily cap of 50 new follows refuses it, a snack says 「今日フォローできるのは50組までです。明日またお試しください。」 In both cases the button reads 「Follow」.

#### Scenario: Fan at the limit taps Follow

- **WHEN** a fan at the plan limit taps 「Follow」
- **THEN** the button still reads 「Follow」 and the follow-limit sheet opens

#### Scenario: Daily cap reached

- **WHEN** the server refuses the follow for the daily cap
- **THEN** the button reads 「Follow」 again and the daily-cap snack is shown
