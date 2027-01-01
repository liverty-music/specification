# components/usecase/user/set-display-name Specification

## Purpose

UserUseCase.SetDisplayName sets, changes or removes a User's display name, the public name on the images the fan shares, and returns the updated User.

## Requirements

### Requirement: The display name is stored or removed for the user

SetDisplayName SHALL take a User id and, optionally, a display name, call User.UpdateDisplayName with them and return the updated User. Its failures, such as NotFound for an unknown User, SHALL be returned as they are.

#### Scenario: Set
- **WHEN** SetDisplayName is called with `りん`
- **THEN** it returns the User with the display name `りん`

#### Scenario: Removed
- **WHEN** SetDisplayName is called without a display name for a User who has one
- **THEN** it returns the User without a display name

#### Scenario: Invalid display name
- **WHEN** SetDisplayName is called with a display name that breaks the User's display name rule
- **THEN** it fails with InvalidArgument and the stored display name is unchanged

#### Scenario: Unknown user
- **WHEN** no User has the given id
- **THEN** SetDisplayName fails with NotFound
