# Spec Delta

## ADDED Requirements

### Requirement: List says who set each hype level
List SHALL return each Follow's hype set by as Follow.ListByUser returns it, so that the caller can tell a level the fan chose from the starting level and from one the app raised.

#### Scenario: One level chosen by the fan
- **WHEN** a fan has one Follow with hype set by fan and one with hype set by default
- **THEN** List returns the first with fan and the second with default
