# Spec Delta

## MODIFIED Requirements

### Requirement: The tier list's share is reported once

When the tier list's share ends, the app SHALL send one usage analytics event stating whether it completed, was cancelled, was downloaded or failed, how many artists the image shows and how many are kept off it; it SHALL send no share preview event for the tier list.

#### Scenario: The tier share is reported
- **WHEN** a guest with 8 artists in the rows and 2 kept off the image completes the share
- **THEN** one tier list share event with the outcome completed, 8 artists and 2 kept off is sent, and no share preview event

#### Scenario: The tier share fails
- **WHEN** the device refuses the tier list share for a reason other than the fan closing the share sheet
- **THEN** one tier list share event with the outcome failed is sent, and the error snack is shown
