# components/infrastructure/fan/web/global/display-name-sheet Specification

## Purpose

The display name sheet is the bottom sheet where a guest or a signed-in fan chooses, changes or removes the display name that the images they share show. The Tier view and Settings open it.

## Requirements

### Requirement: The sheet asks for one public name

The sheet SHALL hold one field, 「ニックネーム」 (EN "Nickname") for the display name, and a save action. The field SHALL hold the current display name, or be empty when there is none; it SHALL NOT suggest the fan's full name or email address. The sheet SHALL say that the name appears on the images the fan shares.

#### Scenario: No display name yet
- **WHEN** a signed-in fan whose full name is 山田 花子 and who has no display name opens the sheet
- **THEN** the field is empty, and the sheet says that the name appears on shared images

#### Scenario: Changing it
- **WHEN** a fan with the display name `りん` opens the sheet
- **THEN** the field holds `りん`

### Requirement: Saving stores the name where the person's data is kept

Saving SHALL first remove white space from both ends of the input. For a signed-in fan it SHALL call UserService.SetDisplayName; for a guest it SHALL keep the name on the device. An empty field SHALL remove the display name. After a save the sheet SHALL close and the screen under it SHALL show the new state.

#### Scenario: Signed-in fan
- **WHEN** a signed-in fan enters `りん ` and saves
- **THEN** UserService.SetDisplayName is called with `りん` and the sheet closes

#### Scenario: Guest
- **WHEN** a guest enters `りん` and saves
- **THEN** no call is made, and after a reload the sheet's field holds `りん`

#### Scenario: Removing it
- **WHEN** a fan clears the field and saves
- **THEN** the fan has no display name

### Requirement: The sheet explains a name it cannot save

When the input breaks the User's display name rule, the sheet SHALL say what is wrong at the field, SHALL save nothing and SHALL stay open. When saving fails, it SHALL say so and stay open with the input.

#### Scenario: Too long
- **WHEN** a fan enters 21 characters and saves
- **THEN** the field says that at most 20 characters are possible, and nothing is saved

#### Scenario: Saving fails
- **WHEN** UserService.SetDisplayName fails with Unavailable
- **THEN** the sheet says that the name was not saved and still holds the input

### Requirement: A change of the display name is reported without the name

When a save changed or removed the display name, the app SHALL send one usage analytics event stating whether the sheet was opened from the Tier view or from Settings and whether a display name is now set. No usage analytics event SHALL carry the display name.

#### Scenario: Set from the Tier view
- **WHEN** a guest opens the sheet from the Tier view and saves `りん`
- **THEN** one event with the Tier view and a set display name is sent, and it does not contain `りん`

#### Scenario: Saved without a change
- **WHEN** a fan saves the name the field already held
- **THEN** no event is sent
