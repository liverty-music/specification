# components/usecase/order/issue Specification

## Purpose
OrderUseCase.Issue charges the card authorization of a Won LotteryEntry's or a placed Checkout's Pending Order, committing the Checkout's tickets first, and makes the Order Paid, with its account-bound covered tickets and its Settlement, exactly once.

```mermaid
sequenceDiagram
autonumber
participant UC as OrderUseCase.Issue
participant LotteryEntry
participant ResaleEntry
participant Checkout
participant Order
participant TicketStock
participant TicketSale
participant Event
participant Organizer
participant IdentityVerification
participant CardAuthorization
LotteryEntry-->>UC: PersistDrawOutcome (Won)
ResaleEntry-->>UC: PersistDrawOutcome (Won)
Note over UC: also started once for each Checkout whose order OrderUseCase.Place places
Note over UC: resumes from the step it reached, and stops after 24 hours with an admin told
alt a Won LotteryEntry
  UC->>LotteryEntry: Get
  UC->>Order: Get
  break Order is Paid
    Note over UC: return the Order
  end
  UC->>TicketStock: Get
  UC->>TicketSale: Get
  UC->>Event: GetOrganizerID
  UC->>Organizer: Get
  opt sale requires verification
    UC->>IdentityVerification: GetByUserID
  end
  loop until charged, Unavailable tried again
    UC->>Event: IsEventPublished
    alt event is not PUBLISHED
      UC->>CardAuthorization: Get
      break card authorization is not Captured
        UC->>LotteryEntry: RevertWin "concert cancelled"
      end
    else event is PUBLISHED
      UC->>CardAuthorization: Capture
      break capture fails with FailedPrecondition
        UC->>LotteryEntry: RevertWin "card could not be charged"
      end
    end
  end
  UC->>CardAuthorization: Get
  UC->>Order: Issue
else a placed Checkout
  UC->>Checkout: Get
  UC->>Order: Get
  break Order is Paid
    Note over UC: return the Order
  end
  UC->>TicketStock: Get
  UC->>TicketSale: Get
  UC->>Event: GetOrganizerID
  UC->>Organizer: Get
  opt sale requires verification
    UC->>IdentityVerification: GetByUserID
  end
  UC->>Checkout: Commit
  break Commit reports NotHeld
    Note over UC: end, the Order stays Pending
  end
  opt Checkout has no capture time
    UC->>CardAuthorization: Capture
    break capture fails with FailedPrecondition
      UC->>Checkout: RevertCommit
    end
    UC->>Checkout: RecordCapture
  end
  UC->>CardAuthorization: Get
  UC->>Order: Issue
else a Won ResaleEntry
  UC->>Event: IsEventPublished
  break event is not PUBLISHED
    UC->>ResaleEntry: RevertWin "concert cancelled"
  end
  UC->>TicketSale: ListByEvent
  opt any sale of the event requires verification
    UC->>IdentityVerification: GetByUserID
  end
  UC->>CardAuthorization: Capture
  alt capture fails with FailedPrecondition
    UC->>ResaleEntry: RevertWin "card could not be charged"
  else not charged when admission opens
    UC->>CardAuthorization: Release
    alt release succeeds
      UC->>ResaleEntry: RevertWin "payment not completed before the show"
    else release fails with FailedPrecondition
      Note over UC: the card was charged, go on to issue
    end
  end
  UC->>Order: Issue
  opt a listing allocated to the entry is Cancelled
    UC->>Order: CreateRefund
    UC->>ResaleEntry: RevertWin "listing cancelled"
  end
end
```

## Requirements

### Requirement: Every Won entry is issued

Issue SHALL run once for each entry that LotteryEntry.PersistDrawOutcome records Won, once for each entry that ResaleEntry.PersistDrawOutcome records Won, and once for each Checkout whose order OrderUseCase.Place places. When Issue stops before it ends, it SHALL resume from the step it reached, without charging the card again. When it has not ended 24 hours after it started, it SHALL stop, leaving the entry or the Checkout and its Order as they are, and an admin SHALL be told.

#### Scenario: Won entry
- **WHEN** a draw records an entry Won
- **THEN** Issue runs for it

#### Scenario: Won resale entry
- **WHEN** a resale draw records an entry Won
- **THEN** Issue runs for its Order once

#### Scenario: Stopped after the charge
- **WHEN** Issue stops after the card was charged and before the Order was made Paid
- **THEN** it resumes, the card is charged once, and the Order becomes Paid once

#### Scenario: Placed checkout
- **WHEN** a fan places the order for their Checkout twice
- **THEN** Issue runs once for the Checkout

### Requirement: Issue returns a Paid Order of a LotteryEntry unchanged

Issue SHALL take a LotteryEntry. It SHALL read the entry with LotteryEntry.Get, failing with NotFound when it does not exist, and its Order with Order.Get. When the Order is Paid, it SHALL return that Order and do nothing else.

#### Scenario: Replayed issuance
- **WHEN** Issue runs again for an entry whose Order is Paid
- **THEN** the Order is returned, the card is not charged again, and no Ticket or Settlement is added

### Requirement: Issue checks a LotteryEntry and reads its records before charging

When the Order of the LotteryEntry is not Paid, before it charges anything, Issue SHALL:
- fail with FailedPrecondition when the entry is not Won or its Order is not Pending;
- read the Order's TicketStock with TicketStock.Get and the entry's sale with TicketSale.Get;
- resolve the stock's event's Organizer with Event.GetOrganizerID and read it with Organizer.Get for its platform fee rate.

Any of these failures SHALL be returned unchanged, with nothing charged or changed.

#### Scenario: Entry not won
- **WHEN** the entry is Entered or Lost
- **THEN** Issue fails with FailedPrecondition, charges nothing and changes nothing

#### Scenario: Organizer unresolved
- **WHEN** Event.GetOrganizerID fails with NotFound
- **THEN** Issue fails with NotFound, nothing is charged and nothing changes

### Requirement: A Won entry is charged while its event is PUBLISHED

After Issue has checked a Won LotteryEntry and read its records, it SHALL charge the Order's card authorization with CardAuthorization.Capture, first checking with Event.IsEventPublished, before every attempt, that the stock's event is PUBLISHED. When the capture fails with Unavailable, it SHALL try again.

#### Scenario: Payment provider unavailable
- **WHEN** CardAuthorization.Capture fails with Unavailable and succeeds 10 minutes later
- **THEN** the card is charged once and the Order becomes Paid

#### Scenario: Payment provider unavailable for a day
- **WHEN** CardAuthorization.Capture fails with Unavailable for 24 hours
- **THEN** Issue stops, the entry stays Won with its Order Pending, nothing is charged, and an admin is told

### Requirement: A charge already made for an unpublished event is kept

When the event of a LotteryEntry's stock is not PUBLISHED, as for a 中止 (cancelled) concert, Issue SHALL read the card authorization with CardAuthorization.Get, since an earlier attempt that failed with Unavailable may have charged it; a failure of that read with Unavailable SHALL be tried again. When it is Captured, Issue SHALL go on as after a successful charge, so the Order is Paid and a cancellation refund reaches it.

#### Scenario: Earlier attempt charged, then concert cancelled
- **WHEN** CardAuthorization.Capture fails with Unavailable although the card was charged, and the concert is cancelled before the next attempt
- **THEN** the card is not charged again, the Order becomes Paid with its Tickets, and the entry stays Won

### Requirement: An uncharged entry of an unpublished event becomes Lost

When the event of a LotteryEntry's stock is not PUBLISHED and the card authorization, read with CardAuthorization.Get, is not Captured, Issue SHALL charge nothing, make the entry Lost and its Order Void with LotteryEntry.RevertWin and the lost reason "concert cancelled", and end without a Paid Order; the card authorization is then released and the fan told from that announcement. Issue SHALL never make the entry Lost while a charge of its Order stands, so no fan is charged without tickets.

#### Scenario: Lottery concert cancelled before the charge
- **WHEN** a Won lottery entry is issued after its concert was cancelled
- **THEN** nothing is charged, the entry is Lost with the lost reason "concert cancelled", its Order is Void and its card authorization is released

#### Scenario: Concert cancelled while the payment provider is unavailable
- **WHEN** CardAuthorization.Capture fails with Unavailable, charging nothing, and the concert is cancelled before the next attempt
- **THEN** nothing is charged and the entry is Lost with the lost reason "concert cancelled"

### Requirement: A card that can no longer be charged makes the entry Lost

When the capture for a LotteryEntry fails with FailedPrecondition, meaning the card authorization can no longer be charged, Issue SHALL make the entry Lost and its Order Void with LotteryEntry.RevertWin and the lost reason "card could not be charged", which announces the entry Lost with that reason, and end without a Paid Order. No loser is promoted (no 繰上げ, promotion of a loser).

#### Scenario: Card authorization no longer chargeable
- **WHEN** CardAuthorization.Capture fails with FailedPrecondition
- **THEN** the entry is Lost with the lost reason "card could not be charged", its Order is Void, nothing is charged, and the entry is announced Lost

### Requirement: Charge, then issue

After the capture for a LotteryEntry, Issue SHALL read the captured payment with CardAuthorization.Get and, with Order.Issue:
- make the Pending Order Paid, with the payment provider, provider payment ID and card facets of the captured payment, and a pay time of the time of issuance;
- issue exactly as many Tickets as the Order's ticket count, each bound to the Order's user, for the stock's event, and Issued at the same time; the Tickets carry no copy of the user's full name or phone number.

#### Scenario: Won entry issued
- **WHEN** Issue runs for a Won entry whose Order for 2 tickets has a 16000 yen card authorization, for an Organizer at 5%
- **THEN** the card is charged 16000 yen, the Order becomes Paid, and 2 Issued Tickets bound to the Order's user for the stock's event and a Held Settlement with one 15200 yen split for the event's Organizer are created

### Requirement: Issuing a Won entry creates a Held Settlement

With the Order.Issue that makes a LotteryEntry's Order Paid, Issue SHALL create a Held Settlement for the event of the Order's TicketStock and its Organizer, with one split paying that Organizer the Order's amount minus the platform fee at the Organizer's rate.

#### Scenario: Settlement of a Won entry
- **WHEN** Issue runs for a Won entry whose Order has a 16000 yen card authorization, for an Organizer at 5%
- **THEN** a Held Settlement with one 15200 yen split for the event's Organizer is created

### Requirement: A failure after a Won entry's charge does not lose the issuance

When Order.Issue for a LotteryEntry fails with AlreadyExists, Issue SHALL return the Order, Paid by the other run. A failure of a read or of Order.Issue after the charge with Unavailable SHALL be tried again. Order.Issue announces the Order as paid together with making it Paid (components/entity/order/issue), so Issue announces nothing itself and an Issue run again after a stop announces nothing twice.

#### Scenario: Concurrent issuance
- **WHEN** Order.Issue fails with AlreadyExists because another run issued the Order first
- **THEN** the Order Paid by the other run is returned

### Requirement: Identity verification binding

When the entry's sale requires verification, Issue SHALL bind every Ticket to the user's IdentityVerification, read with IdentityVerification.GetByUserID whatever its status, before the charge; the name on the Ticket's face stays the user's own full name. When the user has no IdentityVerification, it SHALL fail with that error, charge nothing and change nothing.

#### Scenario: Sale required verification
- **WHEN** the sale requires JPKI-only and the user has an IdentityVerification
- **THEN** every Ticket is bound to that IdentityVerification and its face shows the user's full name

#### Scenario: Identity verification missing
- **WHEN** the sale requires verification and IdentityVerification.GetByUserID fails with NotFound
- **THEN** Issue fails with NotFound, charges nothing and changes nothing

#### Scenario: No requirement
- **WHEN** the sale's requirement is None
- **THEN** the Tickets have no IdentityVerification

### Requirement: Issue returns a Paid Order of a Checkout unchanged

Issue SHALL also take a Checkout. It SHALL read the Checkout with Checkout.Get and its Order with Order.Get; when the Order is Paid it SHALL return it and do nothing else.

#### Scenario: Checkout already paid
- **WHEN** Issue runs for a Checkout whose Order is Paid
- **THEN** the Order is returned and nothing else is done

### Requirement: A failed read before the commit charges nothing

When a Checkout's Order is not Paid, before it commits anything, Issue SHALL read the Order's TicketStock with TicketStock.Get, the Checkout's sale with TicketSale.Get, and the stock's event's Organizer with Event.GetOrganizerID and Organizer.Get for its platform fee rate, returning their failures unchanged with nothing committed or charged.

#### Scenario: Organizer of a Checkout unresolved
- **WHEN** Issue runs for a Checkout whose Order is not Paid and Event.GetOrganizerID fails with NotFound
- **THEN** Issue fails with NotFound and nothing is committed or charged

### Requirement: The tickets of a Checkout are committed first

After it has read a Checkout's TicketStock, sale and Organizer, Issue SHALL commit the tickets with Checkout.Commit at the time it commits, never an earlier time, so a hold that lapsed meanwhile is not committed after its tickets went to another fan; when Commit reports NotHeld, Issue SHALL end without a Paid Order, the Order staying Pending until the Checkout's expiry makes it Void.

#### Scenario: Hold already over
- **WHEN** the hold lapsed while Issue waited in the queue, so Checkout.Commit reports NotHeld
- **THEN** Issue ends, nothing is charged and the Order is not Paid

### Requirement: A Committed Checkout is never charged twice

For a Committed Checkout without a capture time, Issue SHALL charge the Order's card authorization with CardAuthorization.Capture and record the charge with Checkout.RecordCapture. When the capture fails with Unavailable, it SHALL leave the Checkout Committed and try again. A Checkout that already has a capture time SHALL never be charged again.

#### Scenario: Payment provider unavailable during capture
- **WHEN** the capture fails with Unavailable for 5 minutes
- **THEN** the Checkout stays Committed, and once the provider answers the card is charged once and the Order becomes Paid

### Requirement: A Checkout's card that can no longer be charged gives the tickets back

When the capture for a Committed Checkout fails with FailedPrecondition, meaning the card authorization can no longer be charged, Issue SHALL give the tickets back with Checkout.RevertCommit, which makes the Order Void, and end.

#### Scenario: Card no longer chargeable
- **WHEN** the capture fails with FailedPrecondition
- **THEN** the Checkout is Released, its Order is Void, its tickets go back on sale, nothing is charged and Issue ends

### Requirement: Commit a Checkout, charge it once, then issue

After a Checkout is committed and its card authorization charged once, Issue SHALL read the captured payment with CardAuthorization.Get and, with Order.Issue, make the Pending Order Paid, with the captured payment's ID as its provider payment ID, the captured payment's card brand and last four digits, and a pay time of the time of issuance.

#### Scenario: Checkout issued
- **WHEN** Issue runs for a holding Checkout whose Order is for 2 tickets of a SeatType priced 3000 yen, of an Organizer at 8%
- **THEN** the tickets are committed, 6000 yen is charged, the 6000 yen Order becomes Paid, 2 Issued Tickets bound to the fan and a Held Settlement with one 5520 yen split are created, and the Checkout is Completed

### Requirement: Issuing a Checkout creates its Tickets and a Held Settlement

With the Order.Issue that makes a Checkout's Order Paid for its TicketStock's event, Issue SHALL:
- issue exactly as many Tickets as the Order's ticket count, each bound to the Order's user, for the stock's event, and Issued at the same time; the Tickets carry no copy of the user's full name or phone number;
- create a Held Settlement for the event and its Organizer, with one split paying that Organizer the Order's amount minus the platform fee at the Organizer's rate.

#### Scenario: Tickets and Settlement of a Checkout
- **WHEN** Issue runs for a holding Checkout whose 6000 yen Order for 2 tickets is of an Organizer at 8%
- **THEN** 2 Issued Tickets bound to the fan and a Held Settlement with one 5520 yen split are created

### Requirement: A failure after a Checkout's charge does not lose the issuance

When Order.Issue for a Checkout fails with AlreadyExists, Issue SHALL return the Order, Paid by an earlier step. A failure of a read or of Order.Issue after the charge with Unavailable SHALL be tried again. Order.Issue announces the Order as paid together with making it Paid, as for a Won entry, so Issue announces nothing itself.

#### Scenario: Charged but never issued
- **WHEN** the card was charged and Order.Issue keeps failing with Unavailable for 24 hours
- **THEN** Issue stops, the Checkout stays Committed with its capture time and the Order stays Pending

### Requirement: IdentityVerification binding for a Checkout

When the Checkout's sale requires verification, Issue SHALL bind every Ticket to the user's IdentityVerification, read with IdentityVerification.GetByUserID whatever its status before the tickets are committed; the name on the Ticket's face stays the user's own full name. When the user has no IdentityVerification, it SHALL fail with that error, commit nothing and charge nothing. When the requirement is None, the Tickets carry no IdentityVerification.

#### Scenario: Verified sale issued
- **WHEN** a Checkout of a sale that requires verification is placed and the user has an IdentityVerification
- **THEN** every Ticket is bound to that IdentityVerification

#### Scenario: No requirement on a first-come sale
- **WHEN** the sale's requirement is None
- **THEN** the Tickets have no IdentityVerification

### Requirement: A Won resale entry of an unpublished event is not charged

When the Order's source is a Won ResaleEntry, Issue SHALL first check that the entry's event is still PUBLISHED; when it is not, as for a 中止 (cancelled) concert, Issue SHALL charge nothing and make the entry Lost and its Order Void with ResaleEntry.RevertWin, with the lost reason "concert cancelled".

#### Scenario: Concert cancelled before the charge

- **WHEN** a Won entry is issued after its concert was cancelled
- **THEN** nothing is charged, the entry is Lost with the lost reason "concert cancelled", its Order Void, and its card authorization is released

### Requirement: Issue a won resale entry

When the Order's source is a Won ResaleEntry whose event is still PUBLISHED, Issue SHALL charge the Order's card authorization once and then, in one indivisible step: make the Order Paid; void the Ticket of each listing allocated to the entry and make each listing Sold; issue a new Ticket for the fan for each listing; and record the Settlements, so the Organizer is paid once per seat. The listing fans' refunds then follow as for any Sold listing.

#### Scenario: Won entry issued

- **WHEN** a Won entry for 2 tickets of 5000 yen, allocated two listings of two fans, is issued
- **THEN** the fan is charged 10000 yen and holds 2 new Issued Tickets, both listed Tickets are Voided and both listings Sold

### Requirement: A resale Ticket is bound to IdentityVerification when a sale requires it

When the Order's source is a Won ResaleEntry and any TicketSale of the entry's event, read with TicketSale.ListByEvent, requires verification, Issue SHALL bind every new Ticket to the user's IdentityVerification, read with IdentityVerification.GetByUserID whatever its status, before the charge; when the user has none, it SHALL fail with that error, charge nothing and change nothing. When no sale of the event requires verification, the new Tickets carry no IdentityVerification.

#### Scenario: Resale ticket of an event that requires verification

- **WHEN** a Won entry is issued for an event one of whose sales requires verification, and the user has an IdentityVerification
- **THEN** every new Ticket is bound to that IdentityVerification

### Requirement: A failed charge of a Won resale entry is retried or ends the win

For a Won ResaleEntry, when the card authorization can no longer be charged, Issue SHALL make the entry Lost and its Order Void with ResaleEntry.RevertWin, with the lost reason "card could not be charged", so its listings are free again, and charge nothing. From the announcement that an entry is Lost the card authorization is released and the fan told, as for an entry Lost at a draw. Until admission opens a charge that fails with Unavailable SHALL be tried again.

#### Scenario: Card can no longer be charged

- **WHEN** the Won entry's card authorization was cancelled by the card issuer
- **THEN** the entry is Lost, its Order Void, nothing is charged and both listings are free for the next draw

### Requirement: Issue stops charging and releases the card when admission opens

When the charge of a Won ResaleEntry has not succeeded when admission opens, Issue SHALL stop charging and cancel the card authorization with CardAuthorization.Release, within 1 minute of the opening while the workflow runs. When the release succeeds, nothing was charged, and Issue SHALL make the entry Lost with ResaleEntry.RevertWin, with the lost reason "payment not completed before the show"; the fan is told from that announcement, and the card authorization is not released a second time.

#### Scenario: Provider unreachable until the show

- **WHEN** a Won entry's charge keeps failing with Unavailable until the event's admission window opens
- **THEN** Issue stops charging, releases the card authorization, and once the payment provider confirms the release the entry is Lost with the lost reason "payment not completed before the show", its Order Void, nothing is charged and the listed Tickets are admissible

### Requirement: A release refused because the card was charged issues the Order

When the release of a Won ResaleEntry's card authorization, asked for once admission has opened, fails with FailedPrecondition because the card authorization was charged, an earlier attempt did charge the card, and Issue SHALL read the captured payment and issue the Order as after a successful charge.

#### Scenario: Charged before the show after all

- **WHEN** at the opening of admission the release fails with FailedPrecondition because a capture that ended with Unavailable did charge the card
- **THEN** Issue reads the captured payment and issues the Order, and the fan holds the tickets they paid for

### Requirement: A Won resale entry stays Won while its charge outcome is unknown

While the payment provider cannot be reached for the release of a Won ResaleEntry's card authorization once admission has opened, Issue SHALL keep the entry Won, so the listed Tickets stay not admissible, try the release again, and an admin SHALL be told. Issue SHALL never make the entry Lost while the outcome of a charge is unknown, or while a charge it made is not refunded, so no fan is charged without tickets.

#### Scenario: Outcome unknown at the show

- **WHEN** at the opening of admission the last charge attempt ended with Unavailable and the payment provider still cannot be reached
- **THEN** the entry stays Won, Issue keeps trying the release, an admin is told, and the entry is made Lost only after the provider confirms nothing was charged

### Requirement: A Cancelled listing found after the charge refunds the whole charge

When the indivisible step that follows the charge of a Won ResaleEntry's Order finds a listing allocated to the entry Cancelled, because the Order of the fan who listed it was refunded after the draw (an admin's refund for a cancelled concert, or a dispute), it SHALL change nothing, and Issue SHALL refund the whole charge with Order.CreateRefund for the entry's Order and then make the entry Lost and its Order Void with ResaleEntry.RevertWin, with the lost reason "listing cancelled".

#### Scenario: Listing cancelled after the charge

- **WHEN** a Won entry for 1 ticket of 5000 yen was charged and, before its tickets were issued, the Order of the fan who listed its ticket was refunded
- **THEN** 5000 yen is refunded to the fan who made the entry, the entry is Lost with the lost reason "listing cancelled", its Order Void, no Ticket is issued and the listed Ticket stays Voided

### Requirement: The refund for a Cancelled listing is tried again

When the refund of a Won ResaleEntry's whole charge for a Cancelled listing fails with Unavailable, Issue SHALL try it again, keeping the entry Won, and an admin SHALL be told when it has not succeeded in 24 hours. When the entry is made Lost with the lost reason "listing cancelled", the fan is told from the announcement that it is Lost, and no card authorization is released for it.

#### Scenario: Refund for a cancelled listing unavailable

- **WHEN** the refund of a Won entry's whole charge for a Cancelled listing fails with Unavailable for 24 hours
- **THEN** the entry stays Won, Issue tries the refund again and an admin is told

### Requirement: Issue starts no charge once admission has opened

Issue SHALL start no charge for a Won ResaleEntry once the event's admission window has opened (entity/scanner "Admission window"), because the listing fan may be admitted from then on.

#### Scenario: Issue resumed after admission opened

- **WHEN** Issue stopped before its first charge and resumes after the event's admission window opened
- **THEN** it does not charge the card, releases the card authorization, and the entry is Lost with the lost reason "payment not completed before the show"

### Requirement: Issue tries a won resale entry again within a minute

As long as the ResaleEntry is Won and its Order Pending, whatever Issue tries again, before or after the charge, SHALL be tried again at most 1 minute after the last try, because the listed Tickets admit no one in the meantime.

#### Scenario: Provider reachable again before admission opens

- **WHEN** a Won entry's charge failed with Unavailable for 40 minutes, the payment provider answers again and admission has not opened
- **THEN** the card is charged within 1 minute of the provider answering and the Order is issued

#### Scenario: Provider unreachable right after the charge

- **WHEN** a Won entry was charged, reading the captured payment then failed with Unavailable for 40 minutes, and the payment provider answers again
- **THEN** the Order is issued within 1 minute of the provider answering

### Requirement: Issue stops when a listed Ticket was admitted

When the indivisible step that follows the charge finds that the Ticket of a listing allocated to the ResaleEntry has an admit time, which the other requirements keep from happening, Issue SHALL change nothing, try nothing again, leave the entry Won and the charge as it is, and an admin SHALL be told.

#### Scenario: Listed ticket already admitted

- **WHEN** a Won entry was charged and Order.Issue then fails with FailedPrecondition because a listed Ticket has an admit time
- **THEN** Issue ends with that failure without trying again, the entry stays Won and its Order Pending, no Ticket is issued, the charge is neither repeated nor refunded, and an admin is told, who refunds the charge
