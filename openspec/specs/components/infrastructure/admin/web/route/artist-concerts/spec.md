# components/infrastructure/admin/web/route/artist-concerts Specification

## Purpose
The admin console's Artist concerts screen, opened from an Organizer's roster or from Approved Concerts, lists every Concert one Artist performs in, with its performers. On it an admin refunds every fan of a cancelled Concert, merges two Concerts that are one and deletes Concerts.

## Requirements

### Requirement: The screen lists the Artist's concerts with their orders

The Artist concerts screen SHALL list the Concerts that ConcertService.ListByArtist returns for the Artist, oldest first. Each row SHALL show:
- the Concert's date, its Series title and its venue;
- its state: `Published`, `Cancelled`, or `Discovered` for a Concert of a discovered Series;
- for an Organizer's Concert, the number of its Paid Orders and their total in yen, read with OrderService.ListByEvent.

#### Scenario: Cancelled concert with paid orders

- **WHEN** the Artist performs in a CANCELLED Organizer Concert with two Paid Orders of 3,000 yen and 5,000 yen and one Refunded Order
- **THEN** its row shows `Cancelled`, 2 Paid Orders and 8,000 yen

### Requirement: The Artist concerts screen shows the Artist's name

The Artist concerts screen SHALL be opened with the Artist's id only. It SHALL show the Artist's name, read with ArtistService.Get. When ArtistService.Get fails with NotFound, the screen SHALL show `No artist has this id.` and no Concerts. An Artist with no Concert SHALL show its name and `No concerts.`

#### Scenario: No concerts

- **WHEN** the Artist performs in no Concert
- **THEN** the screen shows the Artist's name and `No concerts.`

#### Scenario: Unknown artist

- **WHEN** the screen is opened with an id no Artist has
- **THEN** it shows `No artist has this id.` and no Concerts

### Requirement: Refund all is offered for a cancelled concert with a paid order and asks for confirmation

A row SHALL offer `Refund all` only when the Concert is CANCELLED and has a Paid Order. Activating it SHALL open a modal confirmation dialog stating the number of Paid Orders and their total in yen and that each fan is refunded for 中止 (cancellation). Cancel SHALL receive initial focus, and Cancel and Escape SHALL close the dialog without refunding.

#### Scenario: Published concert

- **WHEN** a row's Concert is PUBLISHED and has Paid Orders
- **THEN** the row does not offer `Refund all`

#### Scenario: Dismissed

- **WHEN** the admin activates `Refund all` and then presses Escape
- **THEN** the dialog closes and OrderService.Refund is not called

### Requirement: Refund all refunds every paid order of a cancelled concert

On confirmation of `Refund all` the screen SHALL call OrderService.Refund with the reason Cancellation for each Paid Order, one at a time, showing how many are done. It SHALL stop at the first failure and show `Refunded <n> of <m> orders. Try again to refund the rest.` After every call it SHALL read the Orders again. A repeated `Refund all` refunds only the Orders still Paid.

#### Scenario: All refunded

- **WHEN** the admin confirms `Refund all` for a CANCELLED Concert with two Paid Orders and both refunds succeed
- **THEN** OrderService.Refund is called twice with the reason Cancellation, and the row shows 0 Paid Orders and no longer offers `Refund all`

#### Scenario: Refund stops part-way

- **WHEN** the first of three refunds succeeds and the second fails with Unavailable
- **THEN** the third is not attempted, the screen shows `Refunded 1 of 3 orders. Try again to refund the rest.`, and the row shows 2 Paid Orders

### Requirement: Delete removes a concert after confirmation

ConcertService.Delete SHALL be called only when the admin activates the Delete control of the row's confirmation dialog, which SHALL be disabled while the call is in flight. When Delete succeeds the row SHALL leave the list.

#### Scenario: Refunded cancelled concert deleted

- **WHEN** the admin deletes a CANCELLED Concert whose Orders are all Refunded and confirms
- **THEN** ConcertService.Delete is called once and the row leaves the list

### Requirement: Delete on a concert row opens a confirmation dialog

Every row SHALL offer `Delete`. Activating it SHALL open a modal confirmation dialog that names the Concert by date and Series title and says that the Concert and its records are removed permanently. Cancel SHALL receive initial focus, and Cancel and Escape SHALL close the dialog without deleting.

#### Scenario: Delete dismissed

- **WHEN** the admin activates Delete and then Cancel
- **THEN** the dialog closes and ConcertService.Delete is not called

### Requirement: A failed concert Delete keeps the row and says why

When ConcertService.Delete fails with FailedPrecondition the screen SHALL keep the row and show `This concert cannot be deleted while it has a paid order, a settlement that is not reversed, or a purchase in progress.`, whatever reason the server gives. Any other failure of ConcertService.Delete SHALL show `Failed to delete the concert.` with the row kept.

#### Scenario: Delete blocked by a paid order

- **WHEN** Delete fails with FailedPrecondition because the Concert has a Paid Order
- **THEN** the row stays and the screen shows `This concert cannot be deleted while it has a paid order, a settlement that is not reversed, or a purchase in progress.`

### Requirement: Merge makes one concert of two

A row whose Concert is `Discovered` SHALL offer `Merge`. Activating it SHALL open a modal dialog that names the Concert and lists the Concerts ConcertService.ListMergeTargets returns for it, each with its start time, venue, performers, Series title and state, and says that the chosen Concert is kept and the row's Concert is removed, with its fans' tracking moved. With no target it SHALL say `No other concert on this date to merge with.`

#### Scenario: Nothing to merge with

- **WHEN** ListMergeTargets returns no Concert
- **THEN** the dialog says `No other concert on this date to merge with.` and offers no Merge control

### Requirement: The merge runs when the admin confirms it

ConcertService.Merge SHALL be called only when the admin chose a Concert and activates the dialog's Merge control, which SHALL be disabled while the call is in flight. When it succeeds, the dialog SHALL close and the list SHALL be read again. When it fails with FailedPrecondition, the dialog SHALL stay open and show `These two concerts cannot be merged.`; any other failure SHALL show `Failed to merge the concerts.`

#### Scenario: Merged into another Artist's concert

- **WHEN** the admin opens `Merge` on HYDE's Concert, chooses L'Arc〜en〜Ciel's Concert and confirms
- **THEN** ConcertService.Merge is called once, and the list shows the kept Concert with both performers

#### Scenario: Merge refused

- **WHEN** Merge fails with FailedPrecondition
- **THEN** the dialog stays open with `These two concerts cannot be merged.` and the row stays

### Requirement: A merge failure is shown where the admin is

When the merge fails after the admin closed its dialog, the row SHALL show the failure.

#### Scenario: Dialog closed while merging

- **WHEN** the admin closes the dialog while Merge is in flight and Merge then fails
- **THEN** the row shows `Failed to merge the concerts.`

### Requirement: Each row names the performers

Each row SHALL name the Artists performing at its Concert, so an admin sees what a merge kept and whether two Concerts are one.

#### Scenario: Shared bill
- **WHEN** a Concert has the performers HYDE and L'Arc〜en〜Ciel
- **THEN** its row names both

### Requirement: The start time of the Concert to merge is shown

Each row, and the Merge dialog where it names the row's Concert, SHALL show the Concert's start time, or that it is unknown, so an admin does not merge the two shows of one day.

#### Scenario: Two shows of one day

- **WHEN** an admin opens `Merge` on a Concert at 18:00 and the listed Concert starts at 13:00
- **THEN** the dialog shows 18:00 beside the Concert it removes and 13:00 beside the listed one
