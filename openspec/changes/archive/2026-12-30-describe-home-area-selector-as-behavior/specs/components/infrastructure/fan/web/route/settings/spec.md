## ADDED Requirements

### Requirement: The fan changes the home area in Settings

The home area row of Settings SHALL show the fan's home area, or that none is set, and open the area choices in a bottom sheet. The chosen area becomes the home: on the account for a signed-in fan, on the device for a guest. The sheet SHALL then close and the row show the new area. When the account's home cannot be saved, the fan SHALL be told and the sheet SHALL stay open for another try.

#### Scenario: The row shows the account's home area

- **WHEN** a signed-in fan opens Settings
- **THEN** the row shows the home area of their account, not one kept on the device, and says it is not set when the account has none

#### Scenario: Opening the area choices

- **WHEN** the fan taps the home area row
- **THEN** a bottom sheet opens with the area choices, their current area marked

#### Scenario: A signed-in fan changes the home area

- **WHEN** a signed-in fan chooses an area
- **THEN** it is saved as the home on their account, the sheet closes, the row shows it, and the Timetable sorts concerts by it on its next load

#### Scenario: A guest changes the home area

- **WHEN** a guest chooses an area
- **THEN** it is kept on the device as the guest's home, and the row shows it

#### Scenario: The home area cannot be saved

- **WHEN** saving a signed-in fan's choice fails
- **THEN** a snack says the HOMEエリア could not be saved, and the sheet stays open with the choices
