# components/usecase/user/update Specification

## Purpose
UserUseCase.Update lets a fan change their own full name and phone number, the 本人確認 details shown on the face of their tickets, at any time.

## Requirements

### Requirement: The caller changes their own personal details

Update SHALL take the calling fan and a new full name, a new phone number or both. It SHALL resolve the caller as UserUseCase.ResolveCaller does, with the same failures; fail with InvalidArgument when a given value breaks the User's personal details rule; store the values with User.UpdatePersonalDetails, keeping a value that was not given; and return the User. The faces of the fan's Tickets SHALL show the new values from then on.

#### Scenario: Fan corrects their name
- **WHEN** a fan who entered as 山田 花子 updates the full name to 佐藤 花子
- **THEN** the User carries 佐藤 花子 and the faces of the fan's Tickets show 佐藤 花子

#### Scenario: Only the phone number given
- **WHEN** the fan gives only a new phone number
- **THEN** the phone number changes and the full name stays

#### Scenario: Invalid phone number
- **WHEN** the new phone number is not in E.164 form
- **THEN** Update fails with InvalidArgument and nothing changes

### Requirement: Updates at the same moment keep each other's value

Update SHALL keep the value that was not given as it is stored when the new value is stored, also when another Update of the same fan runs at the same moment.

#### Scenario: Name and phone number updated at once
- **WHEN** the fan updates only the full name on one device and only the phone number on another at the same moment
- **THEN** the User has the new full name and the new phone number
