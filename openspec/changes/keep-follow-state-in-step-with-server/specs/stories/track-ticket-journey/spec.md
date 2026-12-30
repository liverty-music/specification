# Spec Delta

## ADDED Requirements

### Requirement: A status saved during a load leaves the others in place

When a signed-in fan saves or removes a status while the statuses are being loaded, the app SHALL show the loaded statuses of every other event together with the fan's change. Statuses that arrive after sign-out SHALL NOT be shown.

#### Scenario: Status saved during the first load

- **WHEN** a signed-in fan whose account holds Paid for one event opens the Timetable, and saves Applied for another event before the first load finishes
- **THEN** after the load the first event shows Paid and the second shows Applied

#### Scenario: Statuses arrive after sign-out

- **WHEN** a fan signs out while the statuses are being loaded and they arrive afterwards
- **THEN** no event shows a status
