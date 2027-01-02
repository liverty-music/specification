# Spec Delta

## MODIFIED Requirements

### Requirement: Previews and shares are reported

The app SHALL send one usage analytics event each time a preview opens, stating which kind it is, the screen it opened on and how many concerts its images show, and one when the fan's share ends, stating whether it completed, was cancelled, was downloaded or failed.

#### Scenario: Opened and shared
- **WHEN** a signed-in fan opens the live lineup preview with 5 concerts and completes the share
- **THEN** one preview event for the Timetable with 5 is sent, then one Timetable share event with the outcome completed and 5 concerts

#### Scenario: Failed live lineup share
- **WHEN** the device refuses the share of a live lineup image for a reason other than the fan closing the share sheet
- **THEN** one Timetable share event with the outcome failed is sent, and the preview stays open
