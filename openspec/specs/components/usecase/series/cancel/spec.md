# Cancel

## Purpose

Cancel lets a member of the owning Organizer mark a whole concert or some of its dates 中止 (cancelled): a PUBLISHED Event becomes CANCELLED, disappears from fan lists and is kept rather than deleted, and never changes again; the EventDraft of a DRAFT Event is discarded, and a Series left with no Event is removed.

## Requirements

### Requirement: Only the owner

Cancel SHALL fail with PermissionDenied, without revealing whether the Series exists, when the Series does not exist or is not owned by the caller's Organizer.

#### Scenario: Unknown series
- **WHEN** no Series has the id
- **THEN** Cancel fails with PermissionDenied

### Requirement: Draft or published can be cancelled once

Cancel SHALL take a Series and, optionally, some of its Events, and act at the current time. When no Event is named it SHALL take every DRAFT Event and every PUBLISHED Event still cancellable of the Series (Series.GetAuthored), leaving out those past their cancellation limit (24 hours after their start). It SHALL fail with FailedPrecondition when a named Event is already CANCELLED or is PUBLISHED and no longer cancellable, or when no Event is named and there is nothing to take.

#### Scenario: Cancel twice
- **WHEN** the owner cancels a Series whose Events are all CANCELLED
- **THEN** Cancel fails with FailedPrecondition

#### Scenario: Cancel one date
- **WHEN** the owner names one of three PUBLISHED Events of a Series
- **THEN** that Event is CANCELLED and the other two stay PUBLISHED and visible

#### Scenario: Rest of a tour
- **WHEN** the owner cancels, without naming Events, a Series with one PUBLISHED Event held last week and two in the future
- **THEN** the two future Events are CANCELLED and the held one stays PUBLISHED

#### Scenario: Held concert named
- **WHEN** the owner names a PUBLISHED Event that started 30 hours ago
- **THEN** Cancel fails with FailedPrecondition and nothing changes

### Requirement: What cancelling does to the taken Events

Cancel SHALL cancel the taken Events with Series.CancelEvents: a PUBLISHED Event becomes CANCELLED and is kept, a DRAFT Event loses its EventDraft, and a Series left with no Event is removed.

#### Scenario: Cancel a published concert
- **WHEN** the owner cancels a Series whose Events are PUBLISHED and in the future
- **THEN** every Event is CANCELLED and no longer publicly visible

#### Scenario: Cancel a draft
- **WHEN** the owner cancels a Series whose Events are all DRAFT
- **THEN** the Series is removed with every Event only its Organizer knew, and an Event in the catalog stays as discovery found it
