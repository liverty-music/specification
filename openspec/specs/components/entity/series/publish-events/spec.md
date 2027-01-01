# components/entity/series/publish-events Specification

## Purpose
Publishes chosen DRAFT Events of a first-party Series by applying each EventDraft to its Event, and returns the ids of the Events that were not in the catalog before.

## Requirements

### Requirement: Only drafts of the series

PublishEvents SHALL fail with FailedPrecondition, changing nothing, when a given Event is not a DRAFT Event of the Series, with NotFound when the Series does not exist, and with InvalidArgument when no Event is given.

#### Scenario: Already published
- **WHEN** a given Event is already PUBLISHED
- **THEN** PublishEvents fails with FailedPrecondition

#### Scenario: No event given
- **WHEN** PublishEvents is called with no Event
- **THEN** it fails with InvalidArgument

### Requirement: New concerts of a public series are announced with the publish

When PublishEvents publishes at least one Event that was not in the catalog and the Series' visibility is PUBLIC, it SHALL announce the new concerts as created (Concert.Created) once for each performing Artist of those Events: carrying the Concerts this call brought into the catalog at which that Artist performs, together with the publish: both are stored or neither is.

#### Scenario: Two performers

- **WHEN** PublishEvents makes one Event of a PUBLIC Series with two performers PUBLISHED
- **THEN** two announcements are made, one per performer, each carrying that Concert

#### Scenario: Additional date announced alone

- **WHEN** a PUBLIC Series has three PUBLISHED Events and PublishEvents makes a fourth PUBLISHED
- **THEN** each announcement carries only the fourth Concert

### Requirement: Found, already published and unlisted Events are not announced

Events discovery had already found, whose followers were told then, Events published before, and every Event of an UNLISTED Series SHALL NOT be announced by PublishEvents.

#### Scenario: Only claimed events

- **WHEN** discovery had already found every given DRAFT Event
- **THEN** nothing is announced

#### Scenario: Unlisted series

- **WHEN** PublishEvents makes an Event of an UNLISTED Series PUBLISHED
- **THEN** nothing is announced

### Requirement: A failed publish announces nothing

When PublishEvents fails it SHALL announce nothing. When an announcement cannot be recorded, it SHALL fail with Unavailable and every given Event SHALL stay DRAFT.

#### Scenario: Announcement cannot be recorded

- **WHEN** PublishEvents would make an Event of a PUBLIC Series PUBLISHED and the announcement cannot be recorded
- **THEN** PublishEvents fails with Unavailable and every given Event stays DRAFT

### Requirement: Share token stored with the publish

PublishEvents SHALL take an optional share token. When one is given, PublishEvents SHALL make it the Series' share token together with the publish: both are stored or neither is. When PublishEvents fails for any reason, the Series SHALL keep the share token it had before.

#### Scenario: Token stored with the first publish

- **WHEN** PublishEvents is given a DRAFT Event of an UNLISTED Series without a share token, and the token T
- **THEN** the Event is PUBLISHED and T opens the Series

#### Scenario: Blocked publish stores no token

- **WHEN** PublishEvents is given the token T for an UNLISTED Series without a share token and a given Event is already PUBLISHED
- **THEN** PublishEvents fails with FailedPrecondition, every given Event stays DRAFT and the Series has no share token

### Requirement: A share token is given only to a Series that can take one

A share token SHALL be given only for a Series that can take a first share token (Series, "Share token only on an unlisted series"), judged on the Series as it is when the token is stored: PublishEvents SHALL fail with FailedPrecondition, changing nothing, when the Series is not UNLISTED or already has one, and with AlreadyExists, changing nothing, when another Series holds the given token.

#### Scenario: Token for a public series

- **WHEN** PublishEvents is given a share token for a PUBLIC Series
- **THEN** PublishEvents fails with FailedPrecondition and every given Event stays DRAFT

#### Scenario: Series already has a token

- **WHEN** PublishEvents is given a share token for an UNLISTED Series that already has the token T1
- **THEN** PublishEvents fails with FailedPrecondition, every given Event stays DRAFT and T1 still opens the Series

#### Scenario: Token held by another series

- **WHEN** PublishEvents is given a share token that another Series holds
- **THEN** PublishEvents fails with AlreadyExists, every given Event stays DRAFT and the Series has no share token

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
