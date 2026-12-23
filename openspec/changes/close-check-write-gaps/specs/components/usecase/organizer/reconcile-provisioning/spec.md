## MODIFIED Requirements

### Requirement: A deactivated Organizer is not reactivated

When an Organizer was deactivated while its provisioning was being completed, ReconcileProvisioning SHALL leave it deactivated and SHALL turn off the identities of its Organization through Organization.DeactivateIdentities. When turning them off fails, it SHALL report the Organizer to an admin, who turns them off by calling OrganizerUseCase.Deactivate again.

#### Scenario: Deactivated meanwhile

- **WHEN** an Organizer is deactivated before ReconcileProvisioning moves it to active
- **THEN** it stays deactivated and its owner's identity is turned off
