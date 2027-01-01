# Spec Delta

## MODIFIED Requirements

### Requirement: Quest tickets are reported
The fan app SHALL send one usage analytics event the first time a ticket is shown in a session, one each time it is opened and one when it is declined, each naming the Quest's kind. The events SHALL obey the analytics opt-out.

#### Scenario: Declined ticket
- **WHEN** a fan sees the install ticket, opens it and presses 「あとで」
- **THEN** shown, opened and declined events are sent, each naming install

#### Scenario: Analytics off
- **WHEN** the fan turned analytics off
- **THEN** no ticket event is sent

## ADDED Requirements

### Requirement: A completed Quest is reported once

When the Timetable finds a Quest done that it earlier found open and not done for the same fan on this device, in this session or an earlier one, the fan app SHALL send one usage analytics event naming the Quest's kind and whether the fan had opened its ticket in between. It SHALL be sent whether or not a ticket is stamped, and obey the analytics opt-out. A Quest that was already done when the Timetable first saw it SHALL send nothing.

#### Scenario: Done from its ticket

- **WHEN** a fan opens the hype ticket, sets a hype level and returns to the Timetable
- **THEN** one completed event is sent, naming hype with its ticket opened

#### Scenario: Done without its ticket

- **WHEN** the follow ticket stood on the Timetable unopened and the fan follows a fifth artist on Discovery
- **THEN** one completed event is sent when the fan next sees the Timetable, naming follow with its ticket not opened

#### Scenario: Done in a later session

- **WHEN** a fan opens the install ticket, closes the app, installs it and opens the Timetable the next day in the same browser
- **THEN** one completed event is sent, naming install with its ticket opened

#### Scenario: Already done on a new device

- **WHEN** a signed-in fan who did push, journey and hype long ago opens the Timetable on a device for the first time
- **THEN** no completed event is sent

#### Scenario: Seen again

- **WHEN** the completed event of a Quest was sent and the fan opens the Timetable again
- **THEN** it is not sent again

### Requirement: Signing in completes only the sign-up Quest

When a guest signs in or signs up, the fan app SHALL report the sign-up Quest as completed, and SHALL judge every other Quest anew from the account: one the account has already done SHALL send no completed event.

#### Scenario: Guest signs up

- **WHEN** a guest to whom the Timetable showed the sign-up ticket signs up and returns to the Timetable
- **THEN** one completed event is sent, naming sign-up

#### Scenario: Returning fan signs in on a new device

- **WHEN** a guest who follows no artist opens the Timetable and then signs in to an account that follows 20 artists
- **THEN** the completed event of sign-up is sent and none of follow
