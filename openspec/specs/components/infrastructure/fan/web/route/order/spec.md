# components/infrastructure/fan/web/route/order Specification

## Purpose

The fan's order screen (`/orders/<id>`): the payment of one of their Orders and the Tickets it issued, with the Event those Tickets admit to.

## Requirements

### Requirement: The order names the Event of its tickets

When the Order has at least one Ticket, the screen SHALL show, once for the Order, the Event the Tickets admit to, read with ConcertUseCase.Get: the performing Artists' names, the Series title, the Event date, the start time when known, and the listed venue name, or the Venue's name when there is none. The screen SHALL NOT show the id of the Order, a Ticket or the Event.

#### Scenario: Paid order

- **WHEN** a fan opens a Paid Order with 2 Tickets for an Event of 米津玄師
- **THEN** the Event is shown once, with 米津玄師, the Series title, the Event date, the start time and the venue
- **AND** no id of the Order, a Ticket or the Event is shown

#### Scenario: Refunded order of a cancelled Event

- **WHEN** a fan opens a Refunded Order whose Event was cancelled
- **THEN** the screen names the Event with the same facts

#### Scenario: Start time not known

- **WHEN** the Event of the Order's Tickets has no start time
- **THEN** the Event is shown with its date and venue and no start time

### Requirement: The order does not wait for its Event

The screen SHALL show the payment and the Tickets as soon as they are read. Until the Event is read, it SHALL show a loading placeholder where the Event goes. When the Event cannot be read, it SHALL say there that the event's information could not be loaded and offer to try again, keep the payment and the Tickets shown, and show no id. Trying again SHALL read only the Event.

#### Scenario: Event still being read

- **WHEN** the Order and its Tickets are read and the Event is not yet
- **THEN** the payment and the Tickets are shown, with a loading placeholder where the Event goes

#### Scenario: Event cannot be read

- **WHEN** reading the Event fails
- **THEN** the screen says the event's information could not be loaded and offers to try again
- **AND** the payment and the Tickets stay shown, with no id

#### Scenario: Trying again

- **WHEN** reading the Event failed, the fan tries again and the read succeeds
- **THEN** the Event is shown in place of the message, and the payment and the Tickets stay as they were

### Requirement: The screen's address

The order screen SHALL be served at `/orders/<id>`, where `<id>` is the Order's id.

#### Scenario: The screen's address

- **WHEN** a fan follows the link to the order from one of their virtual tickets
- **THEN** the address bar shows `/orders/<id>` of that ticket's Order
