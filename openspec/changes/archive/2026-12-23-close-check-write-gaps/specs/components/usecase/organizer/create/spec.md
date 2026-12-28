## MODIFIED Requirements

### Requirement: Deactivation during provisioning wins

When the Organizer was deactivated while its Organization was being provisioned, Create SHALL leave it deactivated, SHALL turn off the identities of its Organization through Organization.DeactivateIdentities, because the deactivation could not reach the ones created after it, and SHALL still succeed. When turning them off fails, Create SHALL fail with that error, and an admin turns them off by calling OrganizerUseCase.Deactivate again.

The same SHALL hold when the provisioning fails after the deactivation, since it may have created identities before it failed; Create then fails with the error of the provisioning.

#### Scenario: Deactivated meanwhile

- **WHEN** the Organizer is deactivated before Create moves it to active
- **THEN** Create succeeds, the Organizer stays deactivated and its owner's identity is turned off

#### Scenario: Identities stay on

- **WHEN** the Organizer is deactivated before Create moves it to active, and turning off the identities of its Organization fails
- **THEN** Create fails with that error and the Organizer stays deactivated

#### Scenario: Provisioning fails after a deactivation

- **WHEN** the Organizer is deactivated, the provisioning then creates the owner's identity, and a later step of it fails
- **THEN** the owner's identity is turned off and the Organizer stays deactivated
