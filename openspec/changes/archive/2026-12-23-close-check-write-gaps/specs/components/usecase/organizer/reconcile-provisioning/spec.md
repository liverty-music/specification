## MODIFIED Requirements

### Requirement: A deactivated Organizer is not reactivated

When an Organizer was deactivated while its provisioning was being completed, ReconcileProvisioning SHALL leave it deactivated and SHALL turn off the identities of its Organization through Organization.DeactivateIdentities. When turning them off fails, it SHALL report the Organizer to an admin, who turns them off by calling OrganizerUseCase.Deactivate again.

The same SHALL hold when the provisioning fails after the deactivation, since it may have created identities before it failed; the Organizer is then left deactivated and not retried.

#### Scenario: Deactivated meanwhile

- **WHEN** an Organizer is deactivated before ReconcileProvisioning moves it to active
- **THEN** it stays deactivated and its owner's identity is turned off

#### Scenario: Provisioning fails after a deactivation

- **WHEN** the Organizer is deactivated, the provisioning then creates the owner's identity, and a later step of it fails
- **THEN** the owner's identity is turned off and the Organizer stays deactivated
