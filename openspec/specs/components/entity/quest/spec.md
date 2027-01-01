# components/entity/quest Specification

## Purpose

A Quest is one next step the app invites a fan to take so that it serves them better, such as following more artists or turning push notifications on. The app knows which Quests this fan can do and which are done.

| attribute | meaning | constraint |
|-----------|---------|------------|
| kind | what the fan is invited to do | required; one of follow, sign-up, install, push, journey, hype, share-tier-list, share-lineup |

The kinds are written here in priority order, highest first.

## Requirements

### Requirement: Quests are ordered by priority
Quests SHALL be ordered follow, sign-up, install, push, journey, hype, share-tier-list, share-lineup, highest priority first.

#### Scenario: Ordering the Quests a fan can do
- **WHEN** push, follow and hype are the Quests a fan can do and has not done
- **THEN** their order is follow, push, hype

### Requirement: follow is done at five followed artists
follow SHALL be open to every fan, guest or signed in, and SHALL be done when the fan follows 5 or more artists.

#### Scenario: Four followed artists
- **WHEN** the fan follows 4 artists
- **THEN** follow is not done

#### Scenario: Five followed artists
- **WHEN** the fan follows 5 artists
- **THEN** follow is done

### Requirement: sign-up is open to guests and done once signed in
sign-up SHALL be open only to a guest, and SHALL be done when the fan is signed in.

#### Scenario: Guest
- **WHEN** the fan is a guest
- **THEN** sign-up is open and not done

#### Scenario: Signed-in fan
- **WHEN** the fan is signed in
- **THEN** sign-up is done

### Requirement: install is open where the app can be installed
install SHALL be open only to a fan who is offered installing (home-screen-install, "Who is offered installing"), and SHALL be done when the app counts as installed on this device.

#### Scenario: Browser that cannot install
- **WHEN** a signed-in fan uses a browser that cannot install the app
- **THEN** install is not open

#### Scenario: App installed
- **WHEN** the app counts as installed on this device
- **THEN** install is done

### Requirement: push is open where this browser can be asked
push SHALL be open to a signed-in fan whose browser can receive push notifications, including one that has blocked them. It SHALL be done when this browser is allowed to show notifications and is registered for push. On iOS and iPadOS it is not open until the app runs from the home screen.

#### Scenario: Permission blocked
- **WHEN** a signed-in fan's browser has blocked notifications
- **THEN** push is open and not done

#### Scenario: iOS Safari tab
- **WHEN** a signed-in fan uses the app in iOS Safari without adding it to the home screen
- **THEN** push is not open

#### Scenario: Registered
- **WHEN** this browser allows notifications and is registered for push
- **THEN** push is done

### Requirement: journey is done at the first ticket journey
journey SHALL be open to a signed-in fan who has a concert whose ticket journey they can set on the ticket-tearing pick screen, and SHALL be done when the fan holds at least one TicketJourney.

#### Scenario: No concert to pick
- **WHEN** the fan has no TicketJourney and no concert to pick
- **THEN** journey is not open

#### Scenario: One journey
- **WHEN** the fan holds a TicketJourney
- **THEN** journey is done

### Requirement: hype is done once the fan has chosen a level
hype SHALL be open to a fan, guest or signed in, who follows at least one artist, and SHALL be done when at least one of the fan's Follows has hype set by fan.

#### Scenario: Every level still the starting one
- **WHEN** every Follow of the fan has hype set by default
- **THEN** hype is open and not done

#### Scenario: Raised by the app
- **WHEN** the only changed Follow has hype set by inference
- **THEN** hype is not done

#### Scenario: Chosen by the fan
- **WHEN** one Follow has hype set by fan
- **THEN** hype is done

### Requirement: share-tier-list is done when the share is pressed
share-tier-list SHALL be open to a fan who follows at least one artist, and SHALL be done once the fan has pressed the share action of the tier list image on this device, whether or not anything was posted.

#### Scenario: Share pressed and cancelled
- **WHEN** the fan presses the share action of the tier list and closes the device's share sheet
- **THEN** share-tier-list is done on this device

#### Scenario: Another device
- **WHEN** the fan opens the app on a device where they have not pressed it
- **THEN** share-tier-list is not done there

### Requirement: share-lineup is done when the share is pressed
share-lineup SHALL be open to a signed-in fan whose live lineup (route/timetable, "The live lineup images") holds a concert or who has a concert to pick for it, and SHALL be done once the fan has pressed the share action of an image of their upcoming concerts on this device, whether or not anything was posted.

#### Scenario: Nothing to share
- **WHEN** a signed-in fan's live lineup is empty and there is no concert to pick
- **THEN** share-lineup is not open

#### Scenario: Share pressed
- **WHEN** the fan presses share on the ポスター of their upcoming concerts
- **THEN** share-lineup is done on this device
