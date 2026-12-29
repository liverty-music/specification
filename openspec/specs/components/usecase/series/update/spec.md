# Update

## Purpose

Update lets a member of the owning Organizer edit a concert: everything while it is a draft, and corrections — title, description, performers, doors-open and start times, and new draft dates — once it has published dates. A date the member confirms to be a concert discovery has found becomes that Event.

## Requirements

### Requirement: Only the owner

Update SHALL fail with PermissionDenied, without revealing whether the Series exists, when the Series does not exist or is not owned by the caller's Organizer.

#### Scenario: Another Organizer's series
- **WHEN** a member updates a Series owned by another Organizer
- **THEN** Update fails with PermissionDenied

#### Scenario: Unknown series
- **WHEN** no Series has the id
- **THEN** Update fails with PermissionDenied

### Requirement: Same validation as a new draft

Update SHALL reject unrepresented performers with PermissionDenied and invalid input with InvalidArgument exactly as Create does, except that the date of a PUBLISHED or CANCELLED Event is not checked against the current day. Each new or DRAFT event SHALL give the place id of a picked place, failing with InvalidArgument and changing nothing without one, and its Venue SHALL be found or created from that place as Create does.

#### Scenario: Doors after start
- **WHEN** an updated event opens after it starts
- **THEN** Update fails with InvalidArgument

#### Scenario: Correcting a past published date
- **WHEN** a PUBLISHED Event dated yesterday is given unchanged with a new open time
- **THEN** Update does not fail for the date

#### Scenario: New date without a place id
- **WHEN** the owner adds an event without an id and without a place id
- **THEN** Update fails with InvalidArgument and nothing changes

### Requirement: A published or cancelled date needs no place id

A PUBLISHED or CANCELLED Event given to Update SHALL NOT need a place id: its venue counts as unchanged when the given venue name equals its listed venue name and, when a place id is given and its Venue has one, the two place ids are equal, so a date published before venues were picked from the map catalog can still be corrected.

#### Scenario: Published date without a place id
- **WHEN** the owner corrects the title of a Series whose PUBLISHED Event's Venue has no place id, giving that Event without a place id
- **THEN** the title is changed and the Event keeps its Venue

### Requirement: Corrections keep what publish fixed

Update SHALL read the Series with its Events (Series.GetAuthored) and fail with FailedPrecondition, changing nothing, when:
- a PUBLISHED or CANCELLED Event of the Series is not given, because a published date is cancelled, not removed;
- a given PUBLISHED Event's venue, date or per-account limit differs from the Event's;
- a given CANCELLED Event differs from the Event in any value.

#### Scenario: Published venue changed
- **WHEN** the owner gives a PUBLISHED Event with another venue
- **THEN** Update fails with FailedPrecondition and nothing changes

#### Scenario: Published per-account limit changed
- **WHEN** the owner gives a PUBLISHED Event whose per-account limit is 4 with a limit of 2
- **THEN** Update fails with FailedPrecondition and nothing changes

#### Scenario: Published date left out
- **WHEN** the owner updates a Series and leaves out one of its PUBLISHED Events
- **THEN** Update fails with FailedPrecondition and nothing changes

### Requirement: A published Series keeps its details and its start times on sale

For the Series it reads with its Events (Series.GetAuthored), Update SHALL fail with FailedPrecondition, changing nothing, when:
- the Series has a PUBLISHED or CANCELLED Event and the given type, source page or visibility differ from the Series';
- a given PUBLISHED Event's start time differs from the Event's and TicketSale.ListByEvent returns at least one sale for the Event.

#### Scenario: Visibility changed after publish
- **WHEN** the owner changes a Series with a PUBLISHED Event from PUBLIC to UNLISTED
- **THEN** Update fails with FailedPrecondition

#### Scenario: Start time on sale
- **WHEN** the owner changes the start time of a PUBLISHED Event that a TicketSale names
- **THEN** Update fails with FailedPrecondition and nothing changes

#### Scenario: Start time before any sale
- **WHEN** the owner sets the start time of a PUBLISHED Event that no TicketSale names
- **THEN** the start time is set

### Requirement: Edit applied

Update SHALL apply the edit (Series.Update), keeping the Series' id, Organizer and cover image, and return the Series with its Events and performers (Series.GetAuthored). A failure of Series.Update, such as a new start time whose slot is blocked, SHALL be returned unchanged. Nothing SHALL be announced, whether the Series is a draft or has PUBLISHED Events.

#### Scenario: Event removed
- **WHEN** a draft with two DRAFT Events is updated with one
- **THEN** the returned Series has one DRAFT Event

#### Scenario: Published concert corrected
- **WHEN** the owner changes the title and a PUBLISHED Event's doors-open time
- **THEN** the returned Series has the new title and doors-open time, the Event stays PUBLISHED and no follower is notified

#### Scenario: Additional date added as a draft
- **WHEN** the owner adds an event without an id to a Series with PUBLISHED Events
- **THEN** the returned Series has the new Event as DRAFT and no follower is notified

### Requirement: The checks and the edit take effect together

What Update checked about the Series, its Events and their sales SHALL still hold when the edit is applied: Update runs one after the other with every other change of the same Series, of its Events and of its sales by an Organizer. An Update refused because of such a change SHALL change nothing of the Series.

#### Scenario: Published while the visibility is edited
- **WHEN** a member changes a draft Series from PUBLIC to UNLISTED while another member publishes it as PUBLIC
- **THEN** either the Series is published as UNLISTED, or it is published as PUBLIC and Update fails with FailedPrecondition

### Requirement: A date can be a concert fans already see

Update SHALL take, for each event, an optional discovered Event that the member confirmed to be the same concert, and pass it on to Series.Update. A failure because another Event is in the way SHALL be returned unchanged as FailedPrecondition, storing no Series and no Event.

#### Scenario: Member confirms the discovered concert
- **WHEN** a member saves an event at Zepp Haneda on 2027-03-01 at 18:00 and names the discovered Event there, which has no start time
- **THEN** the returned Series has that Event as its DRAFT Event, fans see the same Concert as before, and nobody is notified

#### Scenario: Unanswered discovered concert
- **WHEN** a member saves the same event without naming the discovered Event
- **THEN** Update fails with FailedPrecondition and nothing is stored
