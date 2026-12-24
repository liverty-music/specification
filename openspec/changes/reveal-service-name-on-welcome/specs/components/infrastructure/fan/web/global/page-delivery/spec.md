# Spec Delta

## ADDED Requirements

### Requirement: Start-up stylesheets stay within their size budget

The stylesheets of the app's own build that load before its first screen SHALL together be at most 50 kB when compressed with brotli, so that a first visit on a slow network does not wait for what its first screen does not draw.

#### Scenario: The start-up stylesheets of a build
- **WHEN** the stylesheets a production build holds and loads before its first screen are compressed with brotli
- **THEN** together they are at most 50 kB

### Requirement: The app starts with the files of the opened screen only

To show its first screen the app SHALL need no file that only another screen uses. The other screens' files SHALL be fetched after the first screen is shown, or when the fan opens them; a failure to fetch one ahead SHALL NOT affect the screen shown. When a file of the opened screen cannot be loaded while the app starts and the device is online, the app SHALL reload itself, at most once in 1 minute.

#### Scenario: Another screen's file cannot be loaded
- **WHEN** the fan opens the app on Welcome and the file of Timetable cannot be loaded, or has not arrived
- **THEN** Welcome is shown and works
- **AND** no error page appears

#### Scenario: The opened screen's file cannot be loaded at the start
- **WHEN** the file of the screen the app is opened on cannot be loaded while the app starts, and the device is online
- **THEN** the app reloads itself once
- **AND** shows that screen when the file loads then
