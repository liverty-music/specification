# List

## Purpose

FollowUseCase.List returns the artists a fan follows, each with the fan's hype level for it.

## Requirements

### Requirement: List returns the fan's follows

List SHALL return the fan's followed artists with their hype levels as Follow.ListByUser returns them, in no particular order. A fan who follows nobody SHALL get an empty list.

#### Scenario: Fan follows three artists

- **WHEN** a fan follows three artists at different hype levels
- **THEN** List returns the three artists, each with its own hype level

#### Scenario: Fan follows nobody

- **WHEN** a fan has no Follow
- **THEN** List returns an empty list

### Requirement: List says who set each hype level
List SHALL return each Follow's hype set by as Follow.ListByUser returns it, so that the caller can tell a level the fan chose from the starting level and from one the app raised.

#### Scenario: One level chosen by the fan
- **WHEN** a fan has one Follow with hype set by fan and one with hype set by default
- **THEN** List returns the first with fan and the second with default
