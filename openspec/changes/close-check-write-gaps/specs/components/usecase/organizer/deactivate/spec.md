## MODIFIED Requirements

### Requirement: Deactivate is idempotent

Deactivate of an Organizer already deactivated SHALL turn off the identities of its Organization again, change nothing else and succeed.

#### Scenario: Already deactivated

- **WHEN** a deactivated Organizer is deactivated again
- **THEN** Deactivate succeeds and the Organizer is unchanged

#### Scenario: Identity left on by a provisioning

- **WHEN** an identity of a deactivated Organizer was created after the deactivation, and an admin deactivates the Organizer again
- **THEN** that identity is turned off

## ADDED Requirements

### Requirement: Freeing the Artists and the status take effect together

Releasing the roster and setting the status SHALL take effect together or not at all, and one after the other with every association of an Artist with the Organizer, so a deactivated Organizer never represents an Artist.

#### Scenario: Artist associated at the same moment
- **WHEN** an Artist is associated with the Organizer while it is deactivated
- **THEN** either the association fails with FailedPrecondition, or the Artist is freed with the others

#### Scenario: Status cannot be stored
- **WHEN** Organizer.SetStatus fails after the Artists were released
- **THEN** Deactivate fails, and the Organizer keeps its Artists and its status
