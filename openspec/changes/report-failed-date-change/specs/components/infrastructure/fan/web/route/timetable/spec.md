## MODIFIED Requirements

### Requirement: A failed reload keeps the concerts on screen

When the Timetable reads the concerts on screen again, for the same date, home area and follows, and that fails, they SHALL stay, and no error page replaces them.

#### Scenario: A reload fails

- **WHEN** concerts are shown and reading them again fails
- **THEN** they stay on screen

## ADDED Requirements

### Requirement: A picked date whose concerts cannot be read is reported

When a signed-in fan picks another date and its concerts cannot be read, the Timetable SHALL say that they could not be loaded, offer a retry and show no concerts of the previous date. The date filter and the address SHALL keep the picked date. The error SHALL go once the concerts are read.

#### Scenario: The concerts of the picked date cannot be read

- **WHEN** the Timetable shows the concerts from today on, and a signed-in fan picks a past date whose concerts cannot be read
- **THEN** the Timetable says they could not be loaded and offers a retry
- **AND** no concert is shown
- **AND** the date filter and the address name the picked date

#### Scenario: The retry succeeds

- **WHEN** the fan retries and the concerts are read
- **THEN** the concerts from the picked date on replace the error

#### Scenario: The fan goes back to the previous date

- **WHEN** the error is shown and the fan picks the previous date again
- **THEN** the concerts of that date replace the error

#### Scenario: Back to the foreground after a failed load

- **WHEN** the error is shown, the installed app returns to the foreground and the concerts are read
- **THEN** the concerts replace the error
