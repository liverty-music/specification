## ADDED Requirements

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
