## MODIFIED Requirements

### Requirement: Deactivation during provisioning wins

When the Organizer was deactivated while its Organization was being provisioned, Create SHALL leave it deactivated, SHALL turn off the identities of its Organization through Organization.DeactivateIdentities, because the deactivation could not reach the ones created after it, and SHALL still succeed. When turning them off fails, Create SHALL fail with that error, and an admin turns them off by calling OrganizerUseCase.Deactivate again.

#### Scenario: Deactivated meanwhile

- **WHEN** the Organizer is deactivated before Create moves it to active
- **THEN** Create succeeds, the Organizer stays deactivated and its owner's identity is turned off
