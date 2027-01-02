# Spec Delta

## ADDED Requirements

### Requirement: The app's Analytics setting does not stop the service's own records

The Analytics setting of the fan app governs what the app sends from the device (`components/infrastructure/fan/web/global/analytics`). What the backend itself records, such as creating an account, a follow, a purchase or a change of the plan, SHALL be sent to product analytics whatever that setting is, because it is a record the service keeps in any case and the Privacy Policy states this use of it.

#### Scenario: Follow with the setting off

- **WHEN** a signed-in fan whose Analytics setting is off follows an artist
- **THEN** product analytics receives the follow from the backend, and the app sends no record of the screen or of the tap
