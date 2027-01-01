# stories/put-my-name-on-shared-images Specification

## Purpose

A fan puts a name of their own choosing on the images they share, so that a post is recognisably theirs without telling their real name. It works before an account exists and follows the fan into it.

```mermaid
eventmodeling
tf 01 ui Fan_MyArtists
tf 02 ui Fan_DisplayNameSheet
tf 03 cmd UserUseCase_Create
tf 04 evt User_Created
tf 05 rmo UserUseCase_Get
tf 06 ui Fan_Settings
tf 07 cmd UserUseCase_SetDisplayName
tf 08 ui Fan_SharePreview
```

## Requirements

### Requirement: The chosen name follows the fan

A display name a guest chose SHALL be on the images they share from that moment, SHALL be on the account they then create (UserUseCase.Create), and SHALL be on the images they make on any device they sign in on (UserUseCase.Get). A change (UserUseCase.SetDisplayName) SHALL apply to every image made after it.

#### Scenario: From guest to account
- **WHEN** a guest saves the display name `りん` in the Tier view, shares the tier list, signs up, and later signs in on another device and opens the Tier view
- **THEN** the shared tier list image and the one on the other device both show `りん`

#### Scenario: Changed in Settings
- **WHEN** a signed-in fan changes the display name from `りん` to `Rin` in Settings and opens the share preview from Timetable
- **THEN** both live lineup images show `Rin` and not `りん`

### Requirement: The real name is never asked for on the way

From Welcome to a shared image, and through sign-up, the fan SHALL NOT be asked for a real name.

#### Scenario: Sign-up and share
- **WHEN** a guest signs up and shares the tier list without choosing a display name
- **THEN** no page asked for a first, last or full name, and the image shows no name
