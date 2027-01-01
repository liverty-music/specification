# components/entity/concert/merge Specification

## Purpose
Merges one Event into another of the same date when the two turn out to be one concert, at whatever Venue each was listed, keeping everything fans, performers and an Organizer attached to the merged Event.

## Requirements

### Requirement: Merge one event into another

Merge SHALL be the only way two Events become one. It SHALL take a source Event and a target Event and, all together or not at all, move everything that refers to the source, so that nothing but the source itself is lost. It SHALL remove the source, leaving its Series in place when that Series is discovered. It SHALL keep the target's id and Venue. It SHALL announce nothing (no Concert.Created).

#### Scenario: Series kept

- **WHEN** the source was the only Event of its Series
- **THEN** that Series still exists after the merge

### Requirement: Merge adds the source's performers and venue names to the target

Merge SHALL:

- add every performer of the source Event to the target Event, unless the target is CANCELLED;
- add to the target's other listed venue names the source's names that the Event rule "Venue names a merge adds" gives.

#### Scenario: Unknown-start event joins a shared bill

- **WHEN** Artist A's Event without a start time is merged into Artist B's Event at 18:00 on the same date at another Venue
- **THEN** the 18:00 Event lists A and B as performers, the Event without a start time is gone, and nothing is announced

#### Scenario: First-party target

- **WHEN** a discovered Event that fans track is merged into a CANCELLED Event of a first-party Series
- **THEN** those fans track the CANCELLED Event, whose times, performers and state are unchanged, and the source is gone

### Requirement: Merge moves fans' ticket journeys to the target

Merge SHALL move every fan's TicketJourney from the source Event to the target Event with its status and status set by, except that a fan who already has a TicketJourney for the target keeps that one.

#### Scenario: Fan tracking the merged event

- **WHEN** a fan has a TicketJourney Tracking the source and none for the target
- **THEN** after the merge the fan has a TicketJourney Tracking the target

#### Scenario: Fan tracking both events

- **WHEN** a fan has a TicketJourney Applied for the target and Tracking for the source
- **THEN** after the merge the fan's TicketJourney for the target is still Applied

#### Scenario: Who set the status is kept

- **WHEN** a fan's TicketJourney of the source is Applied, set by the platform, and the fan has none for the target
- **THEN** the fan's TicketJourney of the target is Applied, set by the platform

### Requirement: Merge moves the source's ticket sale links to the target

Merge SHALL move the source Event's links to TicketSales to the target Event, except that a discovered TicketSale whose Series is not the target's loses its link to the source instead, and a sale's series-wide attribute never changes.

#### Scenario: Discovered sale of another series

- **WHEN** a discovered TicketSale of the source's Series names the source and another Event of that Series, and the target belongs to another Series
- **THEN** after the merge the TicketSale names only the other Event of its own Series

#### Scenario: Only event of a discovered sale

- **WHEN** a discovered TicketSale names only the source, and the target belongs to another Series
- **THEN** the merge succeeds, and the TicketSale names no event and is not series-wide, so it is for no event

#### Scenario: Series-wide discovered sale

- **WHEN** a series-wide discovered TicketSale belongs to the source's Series, and the target belongs to another Series
- **THEN** the merge succeeds and the TicketSale is still series-wide for its own Series

#### Scenario: Last event of a discovered series with a sale into a published event

- **WHEN** the source is the only Event of a discovered Series with a TicketSale and the target is PUBLISHED
- **THEN** the source's fans track the target, the source is gone, and the TicketSale stays with its Series without naming the target

### Requirement: Merge refuses a missing event or a source that is not mergeable

Merge SHALL fail with NotFound when either the source or the target Event does not exist, and SHALL refuse a source that is not mergeable into the target (Event, "Mergeable into another event") with that rule's error. Whether the source is the last Event of a Series with a TicketSale SHALL be judged on what is stored when the merge is made.

#### Scenario: Different date

- **WHEN** the source is on 2026-12-19 and the target on 2026-12-20
- **THEN** Merge fails with InvalidArgument and nothing changes

#### Scenario: First-party source

- **WHEN** the source is a PUBLISHED Event of a first-party Series
- **THEN** Merge fails with FailedPrecondition and nothing changes

#### Scenario: Last event of a series with a ticket sale

- **WHEN** the source is the only Event of its Series, that Series has a discovered TicketSale, and the target is a discovered Event
- **THEN** Merge fails with FailedPrecondition and nothing changes

### Requirement: Merge fails rather than wait for a series being written

Merge SHALL fail with Unavailable, changing nothing, rather than wait for another change that is writing the source Event's Series.

#### Scenario: Series being written

- **WHEN** a TicketSale that names neither Event is being stored for the source's Series while Merge runs
- **THEN** Merge fails with Unavailable and nothing changes

### Requirement: An Organizer's preparation moves with a merge

Merge SHALL move the source's EventDraft with its TicketStocks and Scanners to the target, together with everything else it moves.

#### Scenario: Organizer's preparation kept

- **WHEN** an Event with an EventDraft, a TicketStock and a Scanner is merged into a discovered Event
- **THEN** the target has the EventDraft, the TicketStock and the Scanner, each with its id unchanged

### Requirement: A merge fills only what the target does not know

When the source and the target are both in the catalog, Merge SHALL fill the target's unknown start and open time from the source, unless the target has a publish state. A start time that another Event at the target's Venue on that date, the source aside, has SHALL NOT be given to the target, also when "A merge puts a target outside the catalog in it" gives it; the merge goes on without it.

#### Scenario: Time a third Event has

- **WHEN** a source starting at 13:00 at another Venue is merged into an Event without a start time of its own and with an EventDraft at 18:00, while another Event at the target's Venue on that date starts at 13:00
- **THEN** the merge succeeds and the target has no start time of its own

#### Scenario: Start time only the source knows

- **WHEN** a source starting at 18:00 is merged into a discovered target without a start time
- **THEN** the target starts at 18:00

#### Scenario: Published target keeps its details

- **WHEN** a discovered Event starting at 18:00 is merged into a PUBLISHED Event without a start time
- **THEN** the PUBLISHED Event still has no start time, and the fans who tracked the source track it

### Requirement: A merge puts a target outside the catalog in it

When only the source is in the catalog, Merge SHALL put the target in it: the source's Series, listed venue name, start time and open time SHALL become the target Event's own, and the target's EventDraft SHALL stay as it is.

#### Scenario: Target only its Organizer knows

- **WHEN** a discovered Event listed "Zepp Haneda" is merged into an Event that is not in the catalog
- **THEN** the target is in the catalog under the source's Series, listed "Zepp Haneda", with its EventDraft unchanged
- **AND** fans see the source's start time, or none when the source has none, whatever the EventDraft's start time is

#### Scenario: Target only its Organizer knows and a discovered sale

- **WHEN** the source is the only Event of a discovered Series with a TicketSale that names it, and the target is not in the catalog
- **THEN** the merge succeeds, the target is the Event of that Series, and the TicketSale names the target
