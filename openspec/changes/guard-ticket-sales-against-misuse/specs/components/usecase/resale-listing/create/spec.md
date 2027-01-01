## MODIFIED Requirements

### Requirement: A Ticket of a cancelled concert cannot be listed

Create SHALL fail with FailedPrecondition when Event.IsEventOnSale reports false for a Ticket's event, as for a 中止 (cancelled) concert or a deactivated Organizer.

#### Scenario: Concert cancelled
- **WHEN** the fan lists a Ticket of a cancelled concert
- **THEN** Create fails with FailedPrecondition

#### Scenario: Organizer deactivated
- **WHEN** the Organizer of a PUBLISHED event was deactivated and a fan lists a Ticket for official resale
- **THEN** Create fails with FailedPrecondition and nothing is listed
