# components/entity/organizer/remove-series Specification

## Purpose

Removes a deactivated Organizer's Series, Events and the purchases that ended with them, so that nothing can block the rest of its deletion any more.

## Requirements

### Requirement: Check and removal are one

RemoveSeries SHALL check what blocks an Organizer's deletion (Organizer.Delete, "Delete refuses while purchases or payouts remain" and "Delete refuses while a purchase is in progress") and remove the Organizer's Series, all together or not at all: when something blocks, it SHALL fail with FailedPrecondition and remove nothing. A purchase started while it runs SHALL either be seen by the check or be refused.

#### Scenario: Refunded purchase

- **WHEN** a deactivated Organizer's only Order is Refunded
- **THEN** its Series, Event, Order and Ticket are removed, and the Organizer and its SeriesImage records remain

#### Scenario: Purchase during the removal

- **WHEN** a fan starts a purchase for an Event of the Organizer while RemoveSeries runs
- **THEN** either the purchase is refused, or RemoveSeries fails with FailedPrecondition and removes nothing

#### Scenario: Payout account

- **WHEN** the Organizer has a payout-account record
- **THEN** RemoveSeries fails with FailedPrecondition and nothing is removed

### Requirement: RemoveSeries leaves the Organizer

RemoveSeries SHALL keep the Organizer, which stays deactivated with its short name taken, and its SeriesImage records. It SHALL fail with NotFound when no Organizer has the id. For an Organizer without a Series it SHALL succeed and change nothing.

#### Scenario: Repeated removal

- **WHEN** RemoveSeries runs again after it succeeded
- **THEN** it succeeds and nothing changes

#### Scenario: Unknown Organizer

- **WHEN** no Organizer has the id
- **THEN** it fails with NotFound

### Requirement: What discovery found stays

RemoveSeries SHALL discard the EventDrafts of the Organizer's Series (EventDraft, "Discarding keeps what discovery found"), so a discovered Event the Organizer only prepared stays in the catalog. The Organizer's PUBLISHED and CANCELLED Events SHALL be removed, whether or not discovery had found them first.

#### Scenario: Discovered event being prepared

- **WHEN** the Organizer has an EventDraft for a discovered Event that fans track
- **THEN** the Event and the TicketJourneys remain without the EventDraft
