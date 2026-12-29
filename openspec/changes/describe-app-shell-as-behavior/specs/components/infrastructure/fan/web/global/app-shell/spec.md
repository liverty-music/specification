## REMOVED Requirements

### Requirement: `/config.json` SHALL conform to the runtime configuration schema

**Reason**: It lists fields of a file, one of which (`circuitBaseUrl`) does not exist.

**Migration**: "The app starts only with a complete configuration"; the fields are in `design.md`.

### Requirement: Auth hook guards all authenticated routes

**Reason**: The behaviour does not exist: a guest browses the app, and only some screens redirect a guest.

**Migration**: Each such screen's own spec says where it sends a guest.

### Requirement: Deduplicated auth token refresh on Unauthenticated errors

**Reason**: It repeats `stories/maintain-authenticated-session` in the terms of an interceptor.

**Migration**: `stories/maintain-authenticated-session`.

### Requirement: Haptic feedback for meaningful confirmations

**Reason**: It specifies a shared capability rather than what a fan feels.

**Migration**: "A confirmed action is felt".

### Requirement: Synchronous prelude remains in loading()

**Reason**: It specifies a method body and an `AbortController`.

**Migration**: "A screen shows the answer to its latest load".

### Requirement: Overlay elements excluded from grid flow

**Reason**: It names custom elements, two of which do not exist, and the grid.

**Migration**: "An overlay does not move the screen", "The page header and navigation bar never move", and the stage header in `global/timetable-grid`.

### Requirement: Document root is a non-scrolling frame

**Reason**: It specifies CSS declarations.

**Migration**: "The page header and navigation bar never move"; the declarations are in `design.md`.

## ADDED Requirements

### Requirement: The app starts only with a complete configuration

The app SHALL start only when its configuration is complete and well formed: the environment, the addresses of the API and of the sign-in provider, the sign-in identifiers, the push key and the log level, with matching lists of preview artist IDs and names that may be empty. Otherwise the fan sees the page that says the app could not start.

#### Scenario: A required value is missing or not allowed

- **WHEN** a required value of the configuration is missing, empty or not one of the allowed values
- **THEN** the app does not start

#### Scenario: The preview artist lists differ in length

- **WHEN** the configuration lists a different number of preview artist IDs and names
- **THEN** the app does not start

### Requirement: An overlay does not move the screen

A snack, the error banner or a sheet SHALL appear over the screen and take no room in its layout: the page header, the navigation bar and the content stay where they were.

#### Scenario: A snack appears

- **WHEN** a snack appears over a screen
- **THEN** the page header and the navigation bar stay where they were

### Requirement: A confirmed action is felt

On a device that can vibrate, a confirmed action, such as following or unfollowing an artist, SHALL give a short pulse in addition to what the screen shows. A device that cannot vibrate, or blocks it, shows the same result without an error.

#### Scenario: A follow is confirmed by a pulse

- **WHEN** the fan follows an artist on a device that can vibrate
- **THEN** the device gives a short pulse

#### Scenario: A device that cannot vibrate

- **WHEN** the fan confirms an action on a device that cannot vibrate or blocks it
- **THEN** the action completes without an error

### Requirement: A screen shows the answer to its latest load

When Timetable or My Artists loads again while an earlier load still runs, it SHALL show the answer to the latest load, and a late answer to the earlier one changes nothing. The first frame of Timetable, Discovery and My Artists already shows what the address and the device hold, such as the view the address names and a guest's follows, before any answer arrives.

#### Scenario: An earlier load answers late

- **WHEN** Timetable or My Artists loads again and the earlier load answers or fails afterwards
- **THEN** the screen keeps waiting for the latest load and shows its answer

#### Scenario: The first frame shows what is already known

- **WHEN** Timetable, Discovery or My Artists starts loading
- **THEN** its first frame shows what the address and the device hold, before any answer arrives

### Requirement: The page header and navigation bar never move

The page header SHALL stay at the top of the screen and the navigation bar at its bottom; only the content between them scrolls. A pull or overscroll gesture, a screen change and a script move neither of them, and a pull does not reload the page.

#### Scenario: The document does not scroll

- **WHEN** any screen is open
- **THEN** the page as a whole has nothing to scroll

#### Scenario: A pull on the screen

- **WHEN** the fan pulls down or overscrolls in the installed app
- **THEN** the page does not move or reload, and the header and navigation bar stay in place

#### Scenario: A list is scrolled to its end

- **WHEN** the fan scrolls the concert list to its top or bottom
- **THEN** the scrolling does not carry on into the page around it

#### Scenario: A long list

- **WHEN** the concert list is longer than the screen
- **THEN** the list scrolls
- **AND** the navigation bar stays at the bottom of the screen

#### Scenario: A screen change in a browser tab

- **WHEN** the fan switches tabs in a browser whose address bar makes the area captured for the change taller than the visible screen
- **THEN** the header and the navigation bar stay at the same position in every frame

#### Scenario: A script scrolls the document

- **WHEN** a script scrolls the page during a screen change
- **THEN** the header and the navigation bar stay at the same position in every frame
