## MODIFIED Requirements

### Requirement: Delete removes a deactivated Organizer with its files, Organization and records

Delete SHALL load the Organizer through Organizer.Get, failing with NotFound when it does not exist, and SHALL fail with FailedPrecondition, removing nothing, unless its status is deactivated. It SHALL then, in this order:

1. check what blocks the deletion and remove its Series with their Events through Organizer.RemoveSeries;
2. remove the original and served sizes of every SeriesImage returned by SeriesImage.ListByOrganizer, through SeriesImage.DeleteOriginal and SeriesImage.DeleteVariants;
3. remove its Organization through Organization.Delete, when it has a provider organizer ID;
4. remove what is left of it through Organizer.Delete.

After the first step no Event of the Organizer is left to buy a ticket for, so nothing can block the remaining steps. The Organizer goes last: until then its short name stays taken, so a new Organizer with the same short name cannot be given the Organization that is about to be removed.

Delete needs no confirmation beyond the deactivated status, which only Deactivate sets.

#### Scenario: Deactivated test Organizer

- **WHEN** Delete runs for a deactivated Organizer with a published Series, a cover SeriesImage and an Organization
- **THEN** the Series is removed, then the SeriesImage files, then the Organization, then the Organizer itself, and Delete succeeds

#### Scenario: Active Organizer

- **WHEN** Delete runs for an active Organizer
- **THEN** it fails with FailedPrecondition, and no file, Organization or record is removed

#### Scenario: Organizer without an Organization

- **WHEN** a deactivated Organizer has no provider organizer ID
- **THEN** Organization.Delete is not called and its files and records are removed

#### Scenario: Unknown Organizer

- **WHEN** no Organizer has the id
- **THEN** Delete fails with NotFound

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

Once Organizer.RemoveSeries succeeded, the deletion SHALL go on in the background until it is complete, also when the process that runs it stops, trying a step that fails with a transient error again. Delete SHALL wait up to 8 seconds for the end and fail with Unavailable when the deletion is still going on. When a step fails for good, the deletion SHALL stop and alert an admin; since files and Organizations already removed count as removed, calling Delete again SHALL complete it. Two calls for the same Organizer SHALL run one after the other.

#### Scenario: Organization removal fails
- **WHEN** Organization.Delete fails for good
- **THEN** the deletion stops with the Organizer deactivated and without Series, an admin is alerted, and calling Delete again completes it

#### Scenario: Identity provider down for a while
- **WHEN** Organization.Delete fails with a transient error and succeeds later
- **THEN** the Organizer is removed without the admin calling Delete again

#### Scenario: Server stops part-way
- **WHEN** the process stops after the Series were removed
- **THEN** the deletion goes on from the step it had reached

#### Scenario: Deletion takes longer than the caller waits
- **WHEN** the deletion has not ended after 8 seconds
- **THEN** Delete fails with Unavailable, the deletion goes on, and the Organizer is shown as deactivated until it is gone
