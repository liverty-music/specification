# Spec Delta

## MODIFIED Requirements

### Requirement: Delete removes the user

Delete SHALL load the User through User.Get, failing with NotFound for an unknown User. It SHALL fail with FailedPrecondition, removing nothing, while UserUseCase.ListDeletionBlockers returns any blocker for the User. Otherwise it SHALL start the removal of the User and wait up to 5 seconds for it; the User's Orders, Tickets, LotteryEntries, ResaleEntries and ResaleListings remain. Delete serves a fan removing their own account and an admin removing a fan's.

#### Scenario: Existing user

- **WHEN** Delete is called with a stored User's id and the User holds no Ticket and no Order
- **THEN** the User's identity is removed and the User no longer exists

#### Scenario: Unknown user

- **WHEN** no User has the given id
- **THEN** Delete fails with NotFound

#### Scenario: User holding a ticket

- **WHEN** the User holds an Issued Ticket for an Event whose local date is on or after the current date at the Event's Venue (entity/venue "Current date at a venue")
- **THEN** Delete fails with FailedPrecondition and the User and its identity remain

#### Scenario: User whose concerts are over

- **WHEN** the User's only Ticket is Issued for an Event whose local date has passed, and its Order is Paid
- **THEN** the User is removed and the Order and Ticket remain

#### Scenario: User with a listed resale

- **WHEN** the User has a ResaleListing in status Listed
- **THEN** Delete fails with FailedPrecondition and the User remains

#### Scenario: User with an entry awaiting its draw

- **WHEN** the User has a LotteryEntry in state Entered
- **THEN** Delete fails with FailedPrecondition and the User remains

#### Scenario: User paying for tickets

- **WHEN** the User has a Committed Checkout
- **THEN** Delete fails with FailedPrecondition and the User remains

#### Scenario: User whose win is being charged

- **WHEN** the User has a LotteryEntry in state Won whose Order is Pending
- **THEN** Delete fails with FailedPrecondition and the User remains

#### Scenario: User with only refunded purchases

- **WHEN** the User's only Order is Refunded and its Ticket is Voided
- **THEN** the User is removed and the Order and Ticket remain

#### Scenario: User with a resold listing awaiting its refund

- **WHEN** the User's only ResaleListing is Sold and has no refund time
- **THEN** the User is removed, the listing remains, and the refund of the listing still runs without the User

#### Scenario: Retry after the record failed

- **WHEN** a removal ended with User.Delete failing, and Delete is called again for the User
- **THEN** the User and its identity are removed

#### Scenario: User with a resale entry awaiting its draw

- **WHEN** the User has a ResaleEntry in state Entered
- **THEN** Delete fails with FailedPrecondition and the User remains

## ADDED Requirements

### Requirement: The User is removed before its identity

The removal SHALL check the blockers again and remove the User through User.Delete, with no blocker created between the check and the removal, and only then remove the User's sign-in identity through User.DeleteIdentity.

#### Scenario: Order of the removal

- **WHEN** a removal runs for a User without a blocker
- **THEN** User.DeleteIdentity is called only after User.Delete succeeded

### Requirement: What Delete answers when its wait ends

Delete SHALL succeed when the removal has not ended within the 5 seconds, because the removal then runs to its end on its own, and when the removal ended having removed the User, even if removing the identity failed. When the removal ended without removing the User, Delete SHALL fail with the removal's failure: FailedPrecondition for a blocker, otherwise the code of the failed step.

#### Scenario: Removal takes longer than the wait

- **WHEN** the removal is still running 5 seconds after it started
- **THEN** Delete succeeds and the removal goes on

### Requirement: Delete when the database cannot answer

Delete SHALL fail with Unavailable when the removal cannot be started, or when its state cannot be read. When only a free database connection is missing, Delete SHALL instead read the state again until the 5 seconds end, and then answer as for a removal that has not ended. A started removal goes on in every case, so a later Delete fails with NotFound once that removal has removed the User.

#### Scenario: Busy database during the wait

- **WHEN** the removal has started and no database connection becomes free to read its state within the 5 seconds
- **THEN** Delete succeeds and the removal goes on

#### Scenario: Unreachable database during the wait

- **WHEN** the removal has started and the database refuses connections while Delete waits
- **THEN** Delete fails with Unavailable
