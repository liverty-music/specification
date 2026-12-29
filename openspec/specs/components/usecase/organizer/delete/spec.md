# components/usecase/organizer/delete Specification

## Purpose
OrganizerUseCase.Delete permanently removes a deactivated Organizer at an admin's request, together with its series image files, its Organization and every record kept for it, so test Organizers can be cleaned up without leaving dependents behind. It first checks and removes the Organizer's Series and Events in one step, so nothing can block the rest, which goes on in the background until it is complete.

```mermaid
sequenceDiagram
autonumber
participant UC as OrganizerUseCase.Delete
participant Organizer
participant SeriesImage
participant Organization
UC->>Organizer: Get
break Organizer does not exist
  Note over UC: fail with NotFound
end
break status is not deactivated
  Note over UC: fail with FailedPrecondition, removing nothing
end
UC->>Organizer: RemoveSeries
break a purchase that has not ended, or a payout-account record
  Note over UC: fail with FailedPrecondition, removing nothing
end
Note over UC: from here the deletion goes on in the background, the caller waits up to 8 seconds
UC->>SeriesImage: ListByOrganizer
loop each SeriesImage
  UC->>SeriesImage: DeleteOriginal
  UC->>SeriesImage: DeleteVariants
end
opt the Organizer has a provider organizer ID
  UC->>Organization: Delete
end
UC->>Organizer: Delete
Note over UC: a step that fails for good stops the deletion, and calling Delete again completes it
```

## Requirements

### Requirement: Delete refuses an Organizer that is not deactivated

Delete SHALL load the Organizer through Organizer.Get, failing with NotFound when it does not exist, and SHALL fail with FailedPrecondition, removing nothing, unless its status is deactivated.

#### Scenario: Active Organizer

- **WHEN** Delete runs for an active Organizer
- **THEN** it fails with FailedPrecondition, and no file, Organization or record is removed

#### Scenario: Unknown Organizer

- **WHEN** no Organizer has the id
- **THEN** Delete fails with NotFound

### Requirement: Delete removes a deactivated Organizer with its files, Organization and records

For an Organizer whose status is deactivated, Delete SHALL, in this order:

1. remove its Series through Organizer.RemoveSeries, which checks what blocks it;
2. remove the original and served sizes of every SeriesImage of SeriesImage.ListByOrganizer, through SeriesImage.DeleteOriginal and SeriesImage.DeleteVariants;
3. remove its Organization, when it has one, through Organization.Delete;
4. remove the rest of it through Organizer.Delete.

#### Scenario: Deactivated test Organizer

- **WHEN** Delete runs for a deactivated Organizer with a published Series, a cover SeriesImage and an Organization
- **THEN** the Series is removed, then the SeriesImage files, then the Organization, then the Organizer itself, and Delete succeeds

#### Scenario: Organizer without an Organization

- **WHEN** a deactivated Organizer has no provider organizer ID and no Organization has its short name
- **THEN** Organization.Delete is not called and its files and records are removed

### Requirement: Purchases block deletion before anything is removed

When Organizer.RemoveSeries refuses, because one of the Organizer's Events has a purchase that has not ended or the Organizer has a payout-account record, Delete SHALL fail with FailedPrecondition and SHALL remove no file, Organization or record. Because the check and the removal of the Series happen together, no blocker SHALL be able to appear after files or the Organization are gone.

#### Scenario: Paid order

- **WHEN** an Event of the deactivated Organizer has a Paid Order
- **THEN** Delete fails with FailedPrecondition and no file, Organization or record is removed

#### Scenario: Refunded order

- **WHEN** the only Order for its Events is Refunded
- **THEN** Delete removes the Organizer, the Order and its Ticket

#### Scenario: Purchase while deletion runs

- **WHEN** a fan buys a ticket for an Event of the Organizer after an admin started Delete
- **THEN** either the purchase is refused, or Delete fails with FailedPrecondition with every file, the Organization and every record in place

### Requirement: A failed step can be retried

Once Organizer.RemoveSeries succeeded, the deletion SHALL go on in the background until it is complete, also when the process that runs it stops, trying a step that fails with a transient error again. When a step fails for good, or the deletion has not ended after 7 days, it SHALL stop and alert an admin; since files and Organizations already removed count as removed, calling Delete again SHALL complete it. Two calls for the same Organizer SHALL run one after the other.

#### Scenario: Organization removal fails

- **WHEN** Organization.Delete fails for good
- **THEN** the deletion stops with the Organizer deactivated and without Series, an admin is alerted, and calling Delete again completes it

#### Scenario: Identity provider down for a while

- **WHEN** Organization.Delete fails with a transient error and succeeds later
- **THEN** the Organizer is removed without the admin calling Delete again

#### Scenario: Server stops part-way

- **WHEN** the process stops after the Series were removed
- **THEN** the deletion goes on from the step it had reached

### Requirement: Delete answers within 8 seconds

Delete SHALL wait up to 8 seconds for the end of the deletion and fail with Unavailable when it is still going on.

#### Scenario: Deletion takes longer than the caller waits

- **WHEN** the deletion has not ended after 8 seconds
- **THEN** Delete fails with Unavailable, the deletion goes on, and the Organizer is shown as deactivated until it is gone
