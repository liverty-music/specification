## ADDED Requirements

### Requirement: Freeing the Artists and the status take effect together

Releasing the roster and setting the status SHALL take effect together or not at all, and one after the other with every association of an Artist with the Organizer, so a deactivated Organizer never represents an Artist.

#### Scenario: Artist associated at the same moment
- **WHEN** an Artist is associated with the Organizer while it is deactivated
- **THEN** either the association fails with FailedPrecondition, or the Artist is freed with the others

#### Scenario: Status cannot be stored
- **WHEN** Organizer.SetStatus fails after the Artists were released
- **THEN** Deactivate fails, and the Organizer keeps its Artists and its status

### Requirement: A deactivation wins over a provisioning still running

When an Organizer is deactivated while it is still being provisioned, the provisioning SHALL NOT make it active, and SHALL turn off the identities in its Organization that it created.

#### Scenario: Deactivated while the Organization is set up
- **WHEN** an admin deactivates a provisioning Organizer while its owner's identity is being created
- **THEN** the Organizer stays deactivated and the owner's identity is turned off
