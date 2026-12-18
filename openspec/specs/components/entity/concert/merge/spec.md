# components/entity/concert/merge Specification

## Purpose
Merges a discovered Event into another Event at the same Venue and date when the two turn out to be one concert, keeping what fans and performers had on the merged Event.

## Requirements

### Requirement: Merge one event into another

Merge SHALL take a source Event and a target Event and, all together or not at all:

- add every performer of the source to the target;
- move every fan's TicketJourney from the source to the target, except that a fan who already has a TicketJourney for the target keeps that one;
- move the source's links to TicketSales to the target, except that a discovered TicketSale whose Series is not the target's loses its link to the source instead, and a sale's series-wide attribute never changes;
- add to the target's other listed venue names the source's names that the Event rule "Venue names a merge adds" gives;
- remove the source, leaving its Series in place.

It SHALL announce nothing (no Concert.Created). It SHALL fail with NotFound when either is not an Event that is not DRAFT, and SHALL refuse a source that is not mergeable into the target (Event, "Mergeable into another event") with that rule's error: InvalidArgument when the two Events are the same Event or are at different Venues or dates, and FailedPrecondition when either has a publish state, or when the source is the last Event of its Series and that Series has a TicketSale, whose sales would otherwise be left on a Series without Events. Whether the source is the last Event of a Series with a TicketSale SHALL be judged on what is stored when the merge is made. It SHALL fail with Unavailable, changing nothing, rather than wait for another change that is writing the source's Series.

#### Scenario: Unknown-start event joins a shared bill

- **WHEN** Artist A's Event without a start time is merged into Artist B's Event at 18:00 at the same Venue and date
- **THEN** the 18:00 Event lists A and B as performers, the Event without a start time is gone, and nothing is announced

#### Scenario: Series kept

- **WHEN** the source was the only Event of its Series
- **THEN** that Series still exists after the merge

#### Scenario: Fan tracking the merged event

- **WHEN** a fan has a TicketJourney Tracking the source and none for the target
- **THEN** after the merge the fan has a TicketJourney Tracking the target

#### Scenario: Fan tracking both events

- **WHEN** a fan has a TicketJourney Applied for the target and Tracking for the source
- **THEN** after the merge the fan's TicketJourney for the target is still Applied

#### Scenario: Different date

- **WHEN** the source is on 2026-12-19 and the target on 2026-12-20
- **THEN** Merge fails with InvalidArgument and nothing changes

#### Scenario: First-party source

- **WHEN** the source is a PUBLISHED Event of a first-party Series
- **THEN** Merge fails with FailedPrecondition and nothing changes

#### Scenario: Series being written

- **WHEN** a TicketSale that names neither Event is being stored for the source's Series while Merge runs
- **THEN** Merge fails with Unavailable and nothing changes

#### Scenario: First-party target

- **WHEN** the target is a CANCELLED Event of a first-party Series
- **THEN** Merge fails with FailedPrecondition and nothing changes

#### Scenario: Last event of a series with a ticket sale

- **WHEN** the source is the only Event of its Series and that Series has a discovered TicketSale
- **THEN** Merge fails with FailedPrecondition and nothing changes

#### Scenario: Discovered sale of another series

- **WHEN** a discovered TicketSale of the source's Series names the source and another Event of that Series, and the target belongs to another Series
- **THEN** after the merge the TicketSale names only the other Event of its own Series

#### Scenario: Only event of a discovered sale

- **WHEN** a discovered TicketSale names only the source, and the target belongs to another Series
- **THEN** the merge succeeds, and the TicketSale names no event and is not series-wide, so it is for no event

#### Scenario: Series-wide discovered sale

- **WHEN** a series-wide discovered TicketSale belongs to the source's Series, and the target belongs to another Series
- **THEN** the merge succeeds and the TicketSale is still series-wide for its own Series
