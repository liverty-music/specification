## REMOVED Requirements

### Requirement: Stale-data warning uses overlay pattern

**Reason**: There is no stale-data warning.

**Migration**: None; "A failed reload keeps the concerts on screen" states what the fan sees.

### Requirement: Localized Concert Detail Sheet Copy

**Reason**: It lists translation keys, one of which does not exist.

**Migration**: "The concert sheet speaks the fan's language".

### Requirement: ListFollowed results are cached in memory for the session

**Reason**: It names an RPC and a cache.

**Migration**: "Loaded concerts are reused for 24 hours".

### Requirement: Concert cache is invalidated on follow

**Reason**: It names RPCs and a cache.

**Migration**: "Loaded concerts are reused for 24 hours".

### Requirement: FollowService.List provides hype data on every timetable load

**Reason**: It names an RPC.

**Migration**: "Loaded concerts are reused for 24 hours": hype levels are read on each load.

### Requirement: Timetable service groups concerts by date

**Reason**: `TimetableService.loadTimetableEvents` does not exist, and no request is made per artist.

**Migration**: "Concerts are listed by date".

### Requirement: Timetable route manages stale data on reload failure

**Reason**: It names route fields and methods, and an `isStale` flag that does not exist.

**Migration**: "A failed reload keeps the concerts on screen"; the first load in "Concerts are listed by date".

### Requirement: Journey-Status Presentation

**Reason**: It names a map, translation keys and ARIA attributes.

**Migration**: "A journey status looks the same everywhere"; the map is in `design.md`.

### Requirement: Timetable routes event selection and shows its loading states

**Reason**: It names a component and its event.

**Migration**: "Tapping a concert card opens its details"; loading and empty states are in "The timetable frame paints without data".

## ADDED Requirements

### Requirement: Concerts are listed by date

The Timetable SHALL list the concerts of the artists the fan follows, grouped by date with the earliest first. When the concerts cannot be read on the first load, the fan sees that they could not be loaded and can try again.

#### Scenario: Concerts of several artists

- **WHEN** followed artists have concerts on different dates
- **THEN** the concerts are grouped by date, the earliest first

#### Scenario: The first load fails

- **WHEN** the concerts cannot be read and none are shown yet
- **THEN** the Timetable says they could not be loaded and offers a retry
- **AND** retrying reads them again

### Requirement: Tapping a concert card opens its details

Tapping a discovered concert's card SHALL open its sheet over the Timetable. Tapping the card of a concert an Organizer sells SHALL open its Concert page instead, and going back shows the Timetable at the date the fan left.

#### Scenario: A discovered concert

- **WHEN** the fan taps a discovered concert
- **THEN** its sheet opens over the Timetable

#### Scenario: A concert an Organizer sells

- **WHEN** the fan taps a concert whose Series belongs to an Organizer
- **THEN** its Concert page opens and no sheet

#### Scenario: Back from the Concert page

- **WHEN** the fan opened a Concert page from a card deep in the Timetable and goes back
- **THEN** the Timetable is shown at that date

### Requirement: A failed reload keeps the concerts on screen

When a later load of the Timetable fails, the concerts already shown SHALL stay, and no error page replaces them.

#### Scenario: A reload fails

- **WHEN** concerts are shown and reading them again fails
- **THEN** they stay on screen

### Requirement: Loaded concerts are reused for 24 hours

While the app stays open, concerts read once SHALL be shown again without waiting for 24 hours. They are read again after that, after a restart, when the home area changes or the fan signs out, when the installed app returns to the foreground, after a follow or unfollow, and after a signed-in fan changes a hype level. The hype levels behind the highlight are read on each load.

#### Scenario: Returning within 24 hours

- **WHEN** the fan returns to the Timetable within 24 hours, the app still open, with the same follows and home area
- **THEN** the concerts are shown without reading them again

#### Scenario: After 24 hours

- **WHEN** more than 24 hours have passed
- **THEN** the concerts held are shown at once and read again behind them

#### Scenario: Back to the foreground

- **WHEN** the installed app returns to the foreground on the Timetable
- **THEN** the concerts are read again and replace the ones shown

#### Scenario: A new home area or a sign-out

- **WHEN** the home area changes or the fan signs out
- **THEN** the concerts held are dropped and the next Timetable reads them again

#### Scenario: After a follow or a hype change

- **WHEN** the fan follows or unfollows, or a signed-in fan changes a hype level, and it is saved
- **THEN** the next Timetable reads the concerts again

#### Scenario: A change that is not saved

- **WHEN** a follow, unfollow or hype change fails
- **THEN** the concerts held stay in use

#### Scenario: The levels are read on each load

- **WHEN** the Timetable loads again
- **THEN** the fan's current hype levels decide the highlight

### Requirement: A journey status looks the same everywhere

Each journey status SHALL have one icon and label wherever it appears: Tracking 🔔, Applied 📝, Unpaid 💰, Paid 🎟️, Lost 💔. Unpaid is amber, Paid green, Lost red, the others neutral. Filter chips and the sheet's status row show icon, label and colour; a concert card shows the icon alone, named for screen readers. On the sheet, Tracking is the ticket sale notification button, with its own labels.

#### Scenario: Each status has its icon and colour

- **WHEN** a journey status is shown
- **THEN** it has the icon and colour listed for it

#### Scenario: The same status on every surface

- **WHEN** a status appears on a filter chip, a concert card and the sheet
- **THEN** all show the same icon

#### Scenario: Told without colour

- **WHEN** a fan cannot tell the colours apart
- **THEN** the icon tells the statuses apart

#### Scenario: An icon alone is named

- **WHEN** a screen reader reaches an icon shown without its label
- **THEN** it announces the status by name

### Requirement: The concert sheet speaks the fan's language

Every text of the concert sheet SHALL be shown in the language the app is set to, Japanese or English, and a journey status is never shown as its code name. An open time that is not known is shown as `—`.

#### Scenario: Every text exists in both languages

- **WHEN** the sheet is shown in either language
- **THEN** each of its texts is in that language

#### Scenario: A journey status in words

- **WHEN** the sheet shows a journey status
- **THEN** it shows the label of that status, not its code name

#### Scenario: An unknown open time

- **WHEN** a concert has no known open time
- **THEN** the open and start line shows `—` in place of the open time
