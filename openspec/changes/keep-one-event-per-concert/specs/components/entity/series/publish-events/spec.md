## ADDED Requirements

### Requirement: Publishing applies each EventDraft

PublishEvents SHALL take a Series and one or more of its DRAFT Events, and SHALL publish the EventDraft of each (EventDraft, "Publishing applies the EventDraft"): the Event itself becomes PUBLISHED in the Series, and no Event is added, merged or removed. It SHALL return the ids of the Events that were not in the catalog before; an Event discovery had already found SHALL NOT be returned. Together with the Events, it SHALL remove the ConcertCandidates that belong to the Series.

#### Scenario: Event only the Organizer knew
- **WHEN** a given DRAFT Event is not in the catalog
- **THEN** it becomes PUBLISHED and its id is returned

#### Scenario: Other drafts stay drafts
- **WHEN** a Series has two DRAFT Events and only one is given
- **THEN** only the given one is published and the other stays DRAFT

#### Scenario: Discovered event published
- **WHEN** a given DRAFT Event with a TicketStock was found by discovery and fans track it
- **THEN** the Event is PUBLISHED in the Series with its id, TicketStock and TicketJourneys unchanged, and its id is not returned

#### Scenario: Concert candidates of the series
- **WHEN** a ConcertCandidate belongs to the Series being published
- **THEN** it is removed together with the publish

## MODIFIED Requirements

### Requirement: New concerts of a public series are announced with the publish

When PublishEvents publishes at least one Event that was not in the catalog and the Series' visibility is PUBLIC, it SHALL announce the new concerts as created (Concert.Created) once for each performing Artist of those Events: one announcement per Artist, carrying the Concerts this call brought into the catalog at which that Artist performs, together with the publish: both are stored or neither is. Events discovery had already found, whose followers were told then, Events published before, and every Event of an UNLISTED Series SHALL NOT be announced. When PublishEvents fails it SHALL announce nothing. When an announcement cannot be recorded, PublishEvents SHALL fail with Unavailable and every given Event SHALL stay DRAFT.

#### Scenario: Two performers

- **WHEN** PublishEvents makes one Event of a PUBLIC Series with two performers PUBLISHED
- **THEN** two announcements are made, one per performer, each carrying that Concert

#### Scenario: Additional date announced alone

- **WHEN** a PUBLIC Series has three PUBLISHED Events and PublishEvents makes a fourth PUBLISHED
- **THEN** each announcement carries only the fourth Concert

#### Scenario: Only claimed events

- **WHEN** discovery had already found every given DRAFT Event
- **THEN** nothing is announced

#### Scenario: Unlisted series

- **WHEN** PublishEvents makes an Event of an UNLISTED Series PUBLISHED
- **THEN** nothing is announced

#### Scenario: Announcement cannot be recorded

- **WHEN** PublishEvents would make an Event of a PUBLIC Series PUBLISHED and the announcement cannot be recorded
- **THEN** PublishEvents fails with Unavailable and every given Event stays DRAFT

### Requirement: Share token stored with the publish

PublishEvents SHALL take an optional share token. When one is given, PublishEvents SHALL make it the Series' share token together with the publish: both are stored or neither is. A share token SHALL be given only for a Series that can take a first share token (Series, "Share token only on an unlisted series"), judged on the Series as it is when the token is stored: PublishEvents SHALL fail with FailedPrecondition, changing nothing, when the Series is not UNLISTED or already has one, and with AlreadyExists, changing nothing, when another Series holds the given token. When PublishEvents fails for any reason, the Series SHALL keep the share token it had before.

#### Scenario: Token stored with the first publish

- **WHEN** PublishEvents is given a DRAFT Event of an UNLISTED Series without a share token, and the token T
- **THEN** the Event is PUBLISHED and T opens the Series

#### Scenario: Blocked publish stores no token

- **WHEN** PublishEvents is given the token T for an UNLISTED Series without a share token and a given Event is already PUBLISHED
- **THEN** PublishEvents fails with FailedPrecondition, every given Event stays DRAFT and the Series has no share token

#### Scenario: Token for a public series

- **WHEN** PublishEvents is given a share token for a PUBLIC Series
- **THEN** PublishEvents fails with FailedPrecondition and every given Event stays DRAFT

#### Scenario: Series already has a token

- **WHEN** PublishEvents is given a share token for an UNLISTED Series that already has the token T1
- **THEN** PublishEvents fails with FailedPrecondition, every given Event stays DRAFT and T1 still opens the Series

#### Scenario: Token held by another series

- **WHEN** PublishEvents is given a share token that another Series holds
- **THEN** PublishEvents fails with AlreadyExists, every given Event stays DRAFT and the Series has no share token

## REMOVED Requirements

### Requirement: Draft events become published

**Reason**: Publishing no longer looks for another Event at the slot, because a second Event for the same performance cannot exist.

**Migration**: See "Publishing applies each EventDraft".

### Requirement: Held slots fail the whole publish

**Reason**: No Event can be stored at a slot another Event holds, so the refusal moves to the save of the date (Series.CreateDraft, Series.Update, "A date never adds a second event for one concert") and publishing never meets a held slot.

**Migration**: None: production has no first-party Event.
