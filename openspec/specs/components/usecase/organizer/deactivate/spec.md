# OrganizerUseCase.Deactivate

## Purpose

OrganizerUseCase.Deactivate turns an Organizer off at an admin's request: its members can no longer sign in, its Artists are released for re-association, and the Organizer becomes deactivated.

```mermaid
sequenceDiagram
autonumber
participant UC as OrganizerUseCase.Deactivate
participant Organizer
participant Organization
UC->>Organizer: Get
break Organizer does not exist
  Note over UC: fail with NotFound
end
opt no provider organizer ID recorded
  UC->>Organization: GetByName
end
opt an Organization is found
  UC->>Organization: DeactivateIdentities
  break turning off the identities fails
    Note over UC: fail, status unchanged
  end
end
break already deactivated
  Note over UC: succeed, nothing else changes
end
Note over UC: the next two take effect together or not at all
UC->>Organizer: FreeArtists
UC->>Organizer: SetStatus "deactivated"
opt a provisioning made it active after the identities were turned off
  UC->>Organization: DeactivateIdentities
end
```

## Requirements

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

### Requirement: Deactivate turns off identities, frees Artists, then marks the Organizer

Deactivate SHALL turn off the identities in the Organizer's Organization through Organization.DeactivateIdentities. It SHALL then release the Organizer's roster through Organizer.FreeArtists and set the Organizer's status to deactivated through Organizer.SetStatus. The Organization itself is kept.

#### Scenario: Active Organizer is deactivated

- **WHEN** an active Organizer that represents Artists is deactivated
- **THEN** its members can no longer sign in, its Artists can be associated with another Organizer, and its status is deactivated

### Requirement: Deactivate is idempotent

Deactivate of an Organizer already deactivated SHALL turn off the identities of its Organization again, change nothing else and succeed.

#### Scenario: Already deactivated

- **WHEN** a deactivated Organizer is deactivated again
- **THEN** Deactivate succeeds and the Organizer is unchanged

#### Scenario: Identity left on by a provisioning

- **WHEN** an identity of a deactivated Organizer was created after the deactivation, and an admin deactivates the Organizer again
- **THEN** that identity is turned off

### Requirement: A failed step leaves the Organizer undeactivated for a retry

When turning off the identities or freeing the Artists fails, Deactivate SHALL fail with that error and SHALL NOT set the status to deactivated, so calling it again completes the deactivation.

#### Scenario: Identities cannot be turned off

- **WHEN** Organization.DeactivateIdentities fails
- **THEN** Deactivate fails, the Artists stay represented and the status is unchanged

#### Scenario: Retry after a failure

- **WHEN** Deactivate is called again after a failed attempt
- **THEN** the Organizer is deactivated

### Requirement: Freeing the Artists and the status take effect together

Releasing the roster and setting the status SHALL take effect together or not at all, and one after the other with every association of an Artist with the Organizer, so a deactivated Organizer never represents an Artist.

#### Scenario: Artist associated at the same moment
- **WHEN** an Artist is associated with the Organizer while it is deactivated
- **THEN** either the association fails with FailedPrecondition, or the Artist is freed with the others

#### Scenario: Status cannot be stored
- **WHEN** Organizer.SetStatus fails after the Artists were released
- **THEN** Deactivate fails, and the Organizer keeps its Artists and its status

### Requirement: A provisioning that ends meanwhile leaves no identity on

When a provisioning made the Organizer active after Deactivate turned off the identities and before it set the status, Deactivate SHALL turn off the identities of the Organization again after setting the status. When that fails, Deactivate SHALL fail with that error, and calling it again turns them off.

#### Scenario: Activated while the identities are turned off
- **WHEN** a provisioning creates the owner's identity and makes the Organizer active after Deactivate turned off the identities
- **THEN** the Organizer is deactivated and the owner's identity is turned off
