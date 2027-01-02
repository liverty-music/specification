# Spec Delta

## ADDED Requirements

### Requirement: A failed share of the app is reported

When sharing the app from Settings fails for a reason other than the fan closing the share sheet, or its address cannot be copied, the app SHALL send the app share event with the outcome failed.

#### Scenario: Copying fails

- **WHEN** a fan in a browser without a share sheet shares the app and the browser refuses to copy the address
- **THEN** one app share event with the outcome failed is sent and the error snack is shown
