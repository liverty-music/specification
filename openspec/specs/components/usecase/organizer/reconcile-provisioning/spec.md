# OrganizerUseCase.ReconcileProvisioning

## Purpose

OrganizerUseCase.ReconcileProvisioning finishes provisioning for every Organizer left in status provisioning, for example after a failed Create, so each eventually becomes active with an owner identity.

```mermaid
sequenceDiagram
autonumber
participant UC as OrganizerUseCase.ReconcileProvisioning
participant Organizer
participant Organization
Note over UC: runs every 5 minutes, the first run 5 minutes after the service starts
UC->>Organizer: ListByStatus "provisioning"
break ListByStatus fails
  Note over UC: fail and change nothing
end
loop each Organizer left provisioning
  opt no Organization recorded
    UC->>Organization: Create
    opt Create fails with AlreadyExists
      UC->>Organization: GetByName
    end
    UC->>Organizer: SetProviderOrganizerID
  end
  UC->>Organization: Provision
  UC->>Organizer: CompareAndSetStatus "provisioning to active"
  opt the Organizer was deactivated meanwhile, whether the steps above succeeded or failed
    UC->>Organization: DeactivateIdentities
  end
  opt failure with AlreadyExists, InvalidArgument or FailedPrecondition
    UC->>UC: Deactivate
  end
end
Note over UC: a failed Organizer stays provisioning for the next run, and a deactivated one stays deactivated
```

## Requirements

### Requirement: Runs every 5 minutes

ReconcileProvisioning SHALL run every 5 minutes, the first run 5 minutes after the service starts.

#### Scenario: Scheduled run

- **WHEN** 5 minutes have passed since the previous run
- **THEN** ReconcileProvisioning runs

### Requirement: Completes every Organizer left provisioning

ReconcileProvisioning SHALL find the Organizers in status provisioning through Organizer.ListByStatus and complete each the way Create does, reusing the recorded Organization when there is one. Once its Organization is recorded, it SHALL:

1. complete it through Organization.Provision;
2. move the Organizer from provisioning to active through Organizer.CompareAndSetStatus.

#### Scenario: Organizer left provisioning

- **WHEN** an Organizer is provisioning after a failed Create
- **THEN** it becomes active, linked to one Organization with an owner identity

#### Scenario: Organization already recorded

- **WHEN** an Organizer left provisioning already has a recorded Organization
- **THEN** that Organization is completed and no other Organization is created

### Requirement: ReconcileProvisioning records an Organization when none is recorded

Only when a provisioning Organizer has no recorded Organization, ReconcileProvisioning SHALL create the Organization through Organization.Create; when that fails with AlreadyExists, resolve it through Organization.GetByName, where NotFound fails with Internal and leaves the Organizer provisioning for the next run; then record it through Organizer.SetProviderOrganizerID.

#### Scenario: Organization created but not recorded

- **WHEN** an earlier attempt created the Organization named by an Organizer's short name but did not record it, so Organization.Create fails with AlreadyExists
- **THEN** that Organization is found through Organization.GetByName, recorded and completed, no second Organization is created, and the Organizer becomes active

### Requirement: One failure does not stop the others

When completing one Organizer fails, ReconcileProvisioning SHALL leave it provisioning for the next run and continue with the rest.

#### Scenario: One Organizer fails

- **WHEN** two Organizers are provisioning and provisioning the first fails
- **THEN** the second becomes active and the first stays provisioning

### Requirement: A deactivated Organizer is not reactivated

When an Organizer was deactivated while its provisioning was being completed, ReconcileProvisioning SHALL leave it deactivated and SHALL turn off the identities of its Organization through Organization.DeactivateIdentities. When turning them off fails, it SHALL report the Organizer to an admin, who turns them off by calling OrganizerUseCase.Deactivate again.

#### Scenario: Deactivated meanwhile

- **WHEN** an Organizer is deactivated before ReconcileProvisioning moves it to active
- **THEN** it stays deactivated and its owner's identity is turned off

### Requirement: A provisioning that fails after a deactivation is not retried

When the provisioning fails after the Organizer was deactivated meanwhile, ReconcileProvisioning SHALL turn off the identities of its Organization through Organization.DeactivateIdentities, since it may have created identities before it failed; the Organizer is then left deactivated and not retried. When turning them off fails, it SHALL report the Organizer to an admin, who turns them off by calling OrganizerUseCase.Deactivate again.

#### Scenario: Provisioning fails after a deactivation

- **WHEN** the Organizer is deactivated, the provisioning then creates the owner's identity, and a later step of it fails
- **THEN** the owner's identity is turned off and the Organizer stays deactivated

### Requirement: The run fails when the Organizers cannot be listed

When Organizer.ListByStatus fails, ReconcileProvisioning SHALL fail and change nothing; the next run tries again.

#### Scenario: Listing fails

- **WHEN** Organizer.ListByStatus fails
- **THEN** ReconcileProvisioning fails and no Organizer changes

### Requirement: A permanent failure deactivates the Organizer left provisioning

When completing an Organizer fails with AlreadyExists, InvalidArgument or FailedPrecondition, which retrying cannot fix, ReconcileProvisioning SHALL deactivate it through OrganizerUseCase.Deactivate so that later runs skip it, and SHALL NOT delete it. When the deactivation fails, the Organizer stays provisioning for the next run.

#### Scenario: Owner email rejected

- **WHEN** an Organizer left provisioning fails to complete because the sign-in service rejects its owner email
- **THEN** it becomes deactivated, its records are kept, and the next run does not try it again
