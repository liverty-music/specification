# Spec Delta

## ADDED Requirements

### Requirement: Sharing a ticket image is reported

When the fan shares the image of a virtual ticket, the app SHALL send one usage analytics event with the Event, stating whether the share completed, was cancelled or the image was downloaded.

#### Scenario: Ticket image shared
- **WHEN** a fan shares the image of a virtual ticket and completes the share
- **THEN** one ticket image share event with the Event and the outcome completed is sent
