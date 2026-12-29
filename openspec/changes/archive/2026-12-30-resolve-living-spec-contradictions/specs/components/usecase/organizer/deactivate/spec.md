## MODIFIED Requirements

### Requirement: Deactivate finds the Organization even when it is not recorded

Deactivate SHALL load the Organizer through Organizer.Get, failing with NotFound when it does not exist. The Organization whose identities Deactivate turns off is the one the Organizer's provider organizer ID names or, when none is recorded, the Organization whose name is the Organizer's short name, found through Organization.GetByName; the step is skipped only when GetByName reports NotFound.

#### Scenario: Provisioning Organizer without an Organization

- **WHEN** an Organizer that is provisioning has no provider organizer ID and no Organization has its short name
- **THEN** its Artists are freed and its status becomes deactivated

#### Scenario: Unlinked Organization

- **WHEN** an Organizer that is provisioning has no provider organizer ID but an Organization with its short name exists
- **THEN** that Organization's identities are turned off and the Organizer becomes deactivated

#### Scenario: Unknown Organizer

- **WHEN** no Organizer has the id
- **THEN** Deactivate fails with NotFound
