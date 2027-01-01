## Purpose

Tells whether tickets of an Event may be sold, entered for or resold, which needs a PUBLISHED Event of an Organizer that is active.

## ADDED Requirements

### Requirement: On sale only for a published event of an active Organizer

Event.IsEventOnSale SHALL report true when Event.IsEventPublished would report true for the Event and the Organizer that owns its Series is active, and false otherwise. It SHALL fail with NotFound when no Event has the id, and with InvalidArgument when no id is given.

#### Scenario: Active Organizer

- **WHEN** the Event is PUBLISHED and its Organizer is active
- **THEN** it reports true

#### Scenario: Deactivated Organizer

- **WHEN** the Event is PUBLISHED and its Organizer is deactivated
- **THEN** it reports false

#### Scenario: Cancelled event

- **WHEN** the Event is CANCELLED and its Organizer is active
- **THEN** it reports false

#### Scenario: Unknown event id

- **WHEN** no Event has the id
- **THEN** it fails with NotFound
