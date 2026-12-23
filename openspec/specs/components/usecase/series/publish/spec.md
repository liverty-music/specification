# Publish

## Purpose

Publish lets a member of the owning Organizer take DRAFT Events of a concert live, all of them or only the named ones, including dates added after an earlier publish: they become PUBLISHED, claiming matching discovered Events, and when the Series is PUBLIC, followers of its performers are told about the newly published Events only.

## Requirements

### Requirement: Only the owner

Publish SHALL fail with PermissionDenied, without revealing whether the Series exists, when the Series does not exist or is not owned by the caller's Organizer.

#### Scenario: Another Organizer's series
- **WHEN** a member publishes a Series owned by another Organizer
- **THEN** Publish fails with PermissionDenied

### Requirement: Complete draft required

Publish SHALL fail with FailedPrecondition naming what is missing, publishing nothing and announcing nothing, when the title is blank, when there is no performer, when there is no Event to publish, or when an Event to publish has no venue or no date. Description and cover image SHALL NOT be required.

#### Scenario: No performer
- **WHEN** the draft has no performer
- **THEN** Publish fails with FailedPrecondition and every Event stays DRAFT

#### Scenario: No cover image
- **WHEN** the draft has a title, a performer and a complete event but no description or cover image
- **THEN** Publish succeeds

### Requirement: Unlisted series gets a share token

When the Series can take a first share token (Series, "Share token only on an unlisted series": it is UNLISTED and has no share token yet), Publish SHALL give it a new random share token together with the publish (Series.PublishEvents with that token). A Series that already has a share token SHALL keep it, and Publish SHALL give it no new token. When the publish fails, the Series SHALL have no share token, so a repeated Publish gives it one together with its Events.

What Publish checked about the Series and its Events SHALL still hold when they are published: Publish runs one after the other with every other change of the same Series and of its Events by an Organizer.

#### Scenario: Unlisted publish
- **WHEN** an UNLISTED draft is published
- **THEN** the Series has a PUBLISHED Event and a share token and appears on no fan list

#### Scenario: New date keeps the share link
- **WHEN** a new date of an UNLISTED Series that already has a share token is published
- **THEN** the share token is unchanged

#### Scenario: Failed publish leaves no token
- **WHEN** Publish of an UNLISTED draft fails because Series.PublishEvents fails
- **THEN** every Event stays DRAFT and the Series has no share token

#### Scenario: Repeated publish after a failure
- **WHEN** Publish of an UNLISTED draft failed once and the owner publishes it again
- **THEN** the Series has a PUBLISHED Event and a share token

#### Scenario: Made UNLISTED while publishing
- **WHEN** a member makes a PUBLIC draft Series UNLISTED while another member publishes it
- **THEN** either the Series is published as UNLISTED with a share token, or it is published as PUBLIC and the change of the visibility fails with FailedPrecondition

### Requirement: Publish returns the published series

After a successful publish, Publish SHALL return the Series with its Events and performers.

#### Scenario: Published series returned

- **WHEN** the owner publishes the one DRAFT Event of a Series
- **THEN** Publish returns the Series with that Event PUBLISHED and its performers

### Requirement: Drafts become live

Publish SHALL take a Series and, optionally, some of its Events; when no Event is named it SHALL publish every DRAFT Event of the Series. It SHALL publish them with Series.PublishEvents. A slot held by an Event of another first-party Series, of another Organizer or of the same one, or a slot held by a CANCELLED Event SHALL fail the publish with FailedPrecondition and nothing is published; there is no override. A named Event that is not DRAFT, or a Series with no DRAFT Event when none is named, SHALL fail with FailedPrecondition.

#### Scenario: Claims a discovered event
- **WHEN** a DRAFT Event's slot holds a discovered Event with fan TicketJourneys
- **THEN** that Event joins the Series as PUBLISHED with its id and TicketJourneys kept

#### Scenario: Own other concert holds the slot
- **WHEN** the owner publishes a DRAFT Event whose slot holds a PUBLISHED Event of another of the Organizer's Series
- **THEN** Publish fails with FailedPrecondition, nothing is published and nothing is announced

#### Scenario: Already published
- **WHEN** the owner publishes a Series that has no DRAFT Event
- **THEN** Publish fails with FailedPrecondition

#### Scenario: Additional date on a published tour
- **WHEN** the owner publishes the one DRAFT Event of a Series whose other Events are PUBLISHED
- **THEN** that Event becomes PUBLISHED and the other Events are unchanged

#### Scenario: Only the named date
- **WHEN** a Series has two DRAFT Events and the owner names one of them
- **THEN** only the named Event is published and the other stays DRAFT
