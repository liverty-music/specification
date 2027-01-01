# OrganizerUseCase.Create

## Purpose

OrganizerUseCase.Create registers a new Organizer from a name, a short name and an owner email and provisions its Organization with the owner identity, so the Organizer becomes active and its owner can sign in.

```mermaid
sequenceDiagram
autonumber
participant UC as OrganizerUseCase.Create
participant Organizer
participant Organization
UC->>Organizer: Create "starts provisioning"
break the short name is already used
  Note over UC: fail with AlreadyExists
end
UC->>Organization: Create
opt Create fails with AlreadyExists
  UC->>Organization: GetByName
end
UC->>Organizer: SetProviderOrganizerID
UC->>Organization: Provision
UC->>Organizer: CompareAndSetStatus "provisioning to active"
opt the Organizer was deactivated meanwhile, whether the steps above succeeded or failed
  UC->>Organization: DeactivateIdentities
end
opt recording or completing fails with AlreadyExists, InvalidArgument or FailedPrecondition
  UC->>UC: Deactivate
  UC->>UC: Delete
  Note over UC: fail with the original error
end
Note over UC: another failure leaves the Organizer provisioning for ReconcileProvisioning, and a deactivated one stays deactivated
```

## Requirements

### Requirement: A failed provisioning leaves the Organizer provisioning

When creating, resolving, recording or completing the Organization fails with Internal, or moving the Organizer to active fails, Create SHALL fail with that error and leave the stored Organizer in status provisioning, keeping any recorded Organization; ReconcileProvisioning completes it later.

#### Scenario: Provisioning fails

- **WHEN** Organization.Provision fails with Internal
- **THEN** Create fails and the Organizer stays provisioning, linked to its Organization

#### Scenario: Activation fails

- **WHEN** Organizer.CompareAndSetStatus fails with Unavailable
- **THEN** Create fails with Unavailable and the Organizer stays provisioning, linked to its completed Organization

### Requirement: Deactivation during provisioning wins

When the Organizer was deactivated while its Organization was being provisioned, Create SHALL leave it deactivated, SHALL turn off the identities of its Organization through Organization.DeactivateIdentities, because the deactivation could not reach the ones created after it, and SHALL still succeed. When turning them off fails, Create SHALL fail with that error, and an admin turns them off by calling OrganizerUseCase.Deactivate again.

#### Scenario: Deactivated meanwhile

- **WHEN** the Organizer is deactivated before Create moves it to active
- **THEN** Create succeeds, the Organizer stays deactivated and its owner's identity is turned off

#### Scenario: Identities stay on

- **WHEN** the Organizer is deactivated before Create moves it to active, and turning off the identities of its Organization fails
- **THEN** Create fails with that error and the Organizer stays deactivated

### Requirement: A provisioning that fails after a deactivation still turns off identities

When the provisioning fails after the Organizer was deactivated meanwhile, Create SHALL leave it deactivated and SHALL turn off the identities of its Organization through Organization.DeactivateIdentities, since it may have created identities before it failed; Create then fails with the error of the provisioning, joined by the error of turning them off when that fails too, and an admin then turns them off by calling OrganizerUseCase.Deactivate again.

#### Scenario: Provisioning fails after a deactivation

- **WHEN** the Organizer is deactivated, the provisioning then creates the owner's identity, and a later step of it fails
- **THEN** the owner's identity is turned off and the Organizer stays deactivated

### Requirement: Create stores a provisioning Organizer under an unused short name

Create SHALL take a name, a short name and an owner email. It SHALL then first store a new Organizer through Organizer.Create (it starts provisioning), failing with AlreadyExists and doing nothing else when the short name is already used. Create does not check the owner email against other Organizations: it may be the email of a fan account, an admin or another Organizer's owner. Create does not look for an existing Organizer with the same name.

#### Scenario: Short name already used

- **WHEN** Create runs with the short name of an existing Organizer
- **THEN** it fails with AlreadyExists and no Organizer or Organization is created

#### Scenario: Same name again

- **WHEN** Create runs twice with the same name and two different short names
- **THEN** two Organizers exist, each with its own Organization named by its short name

#### Scenario: Owner email of a fan account

- **WHEN** Create runs with an owner email that a fan account already uses
- **THEN** the Organizer is active, and its Organization holds a separate identity with that email

### Requirement: Create creates, records and completes the Organization

After storing the Organizer, Create SHALL:
1. create its Organization through Organization.Create; when that fails with AlreadyExists, because an earlier attempt created the Organization but did not record it, resolve it through Organization.GetByName, where NotFound fails with Internal;
2. record the Organization at once through Organizer.SetProviderOrganizerID;
3. complete the Organization through Organization.Provision.

#### Scenario: Organization left unrecorded by an earlier attempt

- **WHEN** Organization.Create fails with AlreadyExists because an earlier attempt created the Organization but did not record it
- **THEN** Create resolves the Organization through Organization.GetByName and records it

### Requirement: Create stores, provisions and activates the Organizer

After storing the new Organizer and completing its Organization, Create SHALL move the Organizer from provisioning to active through Organizer.CompareAndSetStatus. It SHALL return the created Organizer.

#### Scenario: Organizer is created

- **WHEN** Create runs with a name and an owner email
- **THEN** the Organizer is active, linked to a new Organization in which the owner identity holds the owner role

### Requirement: A permanent provisioning failure discards the new Organizer

When recording or completing the Organization fails with AlreadyExists, InvalidArgument or FailedPrecondition, which retrying cannot fix, Create SHALL deactivate the Organizer through OrganizerUseCase.Deactivate, remove it and its Organization through OrganizerUseCase.Delete, and fail with the original error. When this clean-up fails, Create SHALL still fail with the original error, leaving at most a deactivated Organizer for an admin to delete.

#### Scenario: Owner email rejected during provisioning

- **WHEN** Organization.Provision fails with InvalidArgument because the sign-in service rejects the owner email
- **THEN** Create fails with InvalidArgument, and neither the Organizer nor its Organization remains
