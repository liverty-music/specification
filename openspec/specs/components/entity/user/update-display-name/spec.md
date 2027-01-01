# components/entity/user/update-display-name Specification

## Purpose

Stores, replaces or removes a User's display name and returns the updated User.

## Requirements

### Requirement: UpdateDisplayName changes only the display name

UpdateDisplayName SHALL set the User's display name to the given one, or remove it when none is given, change no other attribute of the User, and return the updated User. Repeating it with the same value SHALL succeed without a further change.

#### Scenario: First display name
- **WHEN** UpdateDisplayName runs with `りん` for a User without a display name
- **THEN** the returned User has the display name `りん` and every other attribute is unchanged

#### Scenario: Removed
- **WHEN** UpdateDisplayName runs without a display name for a User whose display name is `りん`
- **THEN** the returned User has no display name

#### Scenario: Name another User has
- **WHEN** UpdateDisplayName runs with a display name another User already has
- **THEN** it succeeds

### Requirement: UpdateDisplayName failures

UpdateDisplayName SHALL fail with InvalidArgument when the display name breaks the User's display name rule or the id is empty, and with NotFound when no User has the id; in each case nothing changes.

#### Scenario: Invalid display name
- **WHEN** the display name has 21 characters
- **THEN** UpdateDisplayName fails with InvalidArgument and the stored display name is unchanged

#### Scenario: Unknown id
- **WHEN** no User has the given id
- **THEN** UpdateDisplayName fails with NotFound
