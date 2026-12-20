# Spec Delta

## ADDED Requirements

### Requirement: The first Timetable with concerts is recorded

The first time Timetable shows at least one concert to a visitor's device, the app SHALL send one usage analytics event stating how many concerts it shows and whether the visitor is a guest. A later visit SHALL NOT send it again from the same device.

#### Scenario: First Timetable with concerts
- **WHEN** a guest finishes onboarding and Timetable shows 12 concerts for the first time
- **THEN** one first-timetable event with 12 concerts and guest true is sent, and reopening Timetable sends no second one
