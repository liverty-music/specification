# UserUseCase.Delete

## Purpose

Removes a fan User from the platform, together with the User's sign-in identity, at the fan's own request (`components/adapter/fan/api/rpc/user`) or at an admin's (`components/adapter/admin/api/rpc/user`). No organizer interface exposes it.

```mermaid
sequenceDiagram
autonumber
participant UC as UserUseCase.Delete
participant User
participant FollowPlan
UC->>User: Get
break unknown User, or UserUseCase.ListDeletionBlockers returns a blocker
  Note over UC: NotFound or FailedPrecondition, nothing removed
end
Note over UC: start the removal and wait up to 5 seconds, it runs to its end on its own
UC->>FollowPlan: GetByUserID
opt the FollowPlan has a provider customer id
  UC->>FollowPlan: EndSubscriptions "at once, no refund"
end
break the blockers, checked again, include one
  Note over UC: remove nothing, tell an admin
end
UC->>User: Delete "no blocker created since the check"
UC->>User: DeleteIdentity
UC->>User: ForgetRemovedIdentity "90 seconds later"
```

## Requirements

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

### Requirement: A started removal runs to its end

Once started, a removal SHALL continue whether or not its caller still waits, and SHALL resume after a restart of the platform. A step that fails with Unavailable or DeadlineExceeded SHALL be tried again until 24 hours after the removal started. A User already gone SHALL count as removed, checked before the blockers, and the removal SHALL still remove its identity; an identity already gone SHALL count as removed.

#### Scenario: Record removal fails once

- **WHEN** User.Delete fails with Unavailable and succeeds on a later try
- **THEN** the User and its identity are removed, without anyone calling Delete again

#### Scenario: Identity removal fails once

- **WHEN** the User is removed and User.DeleteIdentity fails with Unavailable, and succeeds on a later try
- **THEN** the identity is removed, without anyone calling Delete again

#### Scenario: Identity provider down for a minute

- **WHEN** User.DeleteIdentity fails with Unavailable for 1 minute and then succeeds
- **THEN** Delete succeeds after 5 seconds, the User is already removed and the identity is removed afterwards

#### Scenario: Restart in the middle

- **WHEN** the platform restarts after the User was removed and before the identity was
- **THEN** the removal resumes and the identity is removed

#### Scenario: Two removals of one User

- **WHEN** two removals of the same User run
- **THEN** the User and its identity are removed and neither removal is reported to an admin

### Requirement: A removal that ends unfinished is reported to an admin

A removal that finds a blocker SHALL remove nothing and end. A removal that ends without having removed both the User and its identity, for a blocker, another failure or after the 24 hours of tries, SHALL be reported to an admin.

#### Scenario: Failure that a retry cannot fix

- **WHEN** User.Delete fails with Internal within the wait
- **THEN** Delete fails with Internal, the User and its identity remain and an admin is told

#### Scenario: Identity that cannot be removed

- **WHEN** the User is removed and User.DeleteIdentity fails with Internal within the wait
- **THEN** Delete succeeds and an admin is told

#### Scenario: Still failing after 24 hours

- **WHEN** a step has failed with Unavailable for 24 hours
- **THEN** the removal stops and an admin is told

#### Scenario: Blocker appears before the removal

- **WHEN** the User gains a blocker after Delete's check and before the removal's check
- **THEN** Delete fails with FailedPrecondition, the User and its identity remain and an admin is told

#### Scenario: Blocker appears before a retry

- **WHEN** User.Delete failed with Unavailable and the User gains a blocker before the next try
- **THEN** the User and its identity remain and an admin is told

### Requirement: A removed identity is forgotten

90 seconds after the removal removed the identity, the platform SHALL forget it through User.ForgetRemovedIdentity, whether or not a caller waits, trying a step that fails with Unavailable or DeadlineExceeded again. A failure that ends the attempt SHALL be reported to an admin. A removal that did not remove the identity SHALL leave the record.

#### Scenario: Identity removed

- **WHEN** a removal removed the User and its identity
- **THEN** 90 seconds later the identity is no longer recorded as removed

#### Scenario: Identity not removed

- **WHEN** a removal removed the User and ended with User.DeleteIdentity failing
- **THEN** the identity stays recorded as removed

### Requirement: Removal ends a paid plan

When the User's FollowPlan (FollowPlan.GetByUserID) has a provider customer id, the removal SHALL, before its check of the blockers and the removal of the User through User.Delete, which stay together with no blocker created between them, end every subscription of that customer at once (FollowPlan.EndSubscriptions), without refunding the rest of a period. This covers a paid plan, a payment not yet reported, and a second subscription.

#### Scenario: Fan at Arena deletes the account

- **WHEN** a fan at Arena with 10 days left in the period deletes the account
- **THEN** the subscription ends at once with no refund and the User is removed

#### Scenario: Payment not yet reported

- **WHEN** a fan whose FollowPlan is still at LiveHouse has just paid for Hall and deletes the account before the payment is reported
- **THEN** the Hall subscription ends at once and the User is removed

### Requirement: Ending the subscriptions is a step of the removal

Ending the subscriptions SHALL be a step of the removal like the others: a failure with Unavailable or DeadlineExceeded is tried again until 24 hours after the removal started, another failure ends the removal without removing the User and is reported to an admin, and a retry finds the subscriptions already ended. When a blocker appears after the subscriptions were ended, the User remains without a paid plan and an admin is told, as for any removal that ends without removing the User.

#### Scenario: Payment provider down for a minute

- **WHEN** a fan at Hall deletes the account and ending the subscription fails with Unavailable for 1 minute and then succeeds
- **THEN** the subscription ends and the User is removed, without anyone calling Delete again

### Requirement: A User without a provider customer id is removed without the payment provider

A User with no FollowPlan, or one without a provider customer id, SHALL be removed without calling the payment provider.

#### Scenario: Fan who never paid

- **WHEN** a fan with no FollowPlan deletes the account
- **THEN** the User is removed and the payment provider is not called

### Requirement: The removal leaves no email address at the payment provider

After a removal, the fan's customer record at the payment provider SHALL have no email address, also when work that gives that record the fan's email was under way while the User was removed. The removal SHALL NOT wait for such work: after User.Delete succeeded, it SHALL end the customer's subscriptions and unset the address once more (FollowPlan.EndSubscriptions), in order after that work. Work of a removed fan that had not yet started SHALL send nothing to the payment provider.

#### Scenario: Email change applied during the deletion

- **WHEN** a fan's changed email is being given to the customer record while the fan's account is deleted
- **THEN** the User is removed without waiting for it, and the customer record ends with no email address

#### Scenario: Subscribe during the deletion

- **WHEN** a fan's Subscribe is giving the fan's email to the customer record while the account is deleted
- **THEN** the customer record ends with no email address

#### Scenario: Subscribe waiting behind the deletion

- **WHEN** a fan's Subscribe runs only after the fan's account was removed
- **THEN** nothing is sent to the payment provider
