# Ticket Journey

## Purpose

A Ticket Journey is a fan's own record of where they stand in getting a ticket for one event, from watching for the sale through a lottery to a secured ticket. A fan has at most one journey per event; the fan sets it by hand and the system does not check it against real ticket sales. The platform records what it knows itself: a lottery entry on the platform marks it Applied, a lost entry marks it Lost and a ticket the platform issues marks it Paid. The app starts Tracking when the fan adds the event to their calendar.

| attribute | meaning | constraint |
|-----------|---------|------------|
| user id | the fan who owns the journey | required; always the fan the journey was recorded for, never chosen by another user |
| event id | the event the journey is about (an event, not a concert, so that non-music events can be tracked later) | required; an event that exists; together with user id it identifies the journey |
| status | the fan's current stage | required; one of Tracking, Applied, Lost, Unpaid, Paid; a journey never exists without one of these five |
| status set by | who set the status: the fan (fan), the platform from a record of its own such as an entered lottery or a paid Order (platform), or the app from the fan's own actions (inference) | required; one of fan, platform, inference |

States:

- Tracking: the fan is watching the event for ticket sales information. It is also the fan's "tell me about this sale" signal for the event's series.
- Applied: the fan has entered a ticket lottery (抽選申込済 lottery applied).
- Lost: the fan lost the lottery (落選 lottery lost) or missed the payment deadline (入金期限切れ payment deadline expired).
- Unpaid: the fan won or bought a ticket and still has to pay (入金待ち awaiting payment).
- Paid: the fan has paid and secured the ticket (チケット確保 ticket secured).

Events announced about it:

| event | announced by | carries |
|-------|--------------|---------|
| TicketJourney.StatusChanged | TicketJourney.Upsert, TicketJourney.UpsertIfReplaceable | the journey with its status and status set by |

```mermaid
erDiagram
  User ||--o{ TicketJourney : "records"
  Event ||--o{ TicketJourney : "is tracked in"
```

Every status may follow every other status. The diagram shows the typical flow only.

```mermaid
stateDiagram-v2
  [*] --> Tracking
  Tracking --> Applied
  Tracking --> Unpaid
  Applied --> Unpaid
  Applied --> Lost
  Unpaid --> Paid
  Unpaid --> Lost
  Lost --> Tracking
  note right of Tracking: any status may be set from any other status
```

## Requirements

### Requirement: Status is one of the five journey statuses

A Ticket Journey's status SHALL be exactly one of Tracking, Applied, Lost, Unpaid and Paid. Any other value is not a journey status.

#### Scenario: A defined status

- **WHEN** a journey's status is Applied
- **THEN** the status is valid

#### Scenario: No status or an unknown status

- **WHEN** a journey is given no status, or a value outside the five journey statuses
- **THEN** the status is not valid

### Requirement: Any status may follow any status

A Ticket Journey SHALL accept any of the five statuses as its next status, whatever its current status is, so the fan can always match the journey to their real situation. There is no transition guard.

#### Scenario: Going back from Paid to Tracking

- **WHEN** a journey's status is Paid and Tracking is given as its next status
- **THEN** the change is allowed

#### Scenario: Skipping the lottery

- **WHEN** a journey's status is Tracking and Unpaid is given as its next status
- **THEN** the change is allowed

### Requirement: Which journeys the platform and the app may replace

A status set by inference SHALL replace no journey: the app records it only when the fan has no journey for the event. Applied set by the platform SHALL replace a journey at Tracking, Applied or Lost, whoever set it, and SHALL NOT replace a journey at Unpaid or Paid, because the fan already has a ticket for the event. A status the fan sets replaces any journey (components/entity/ticket-journey/upsert).

#### Scenario: Inference over an existing journey

- **WHEN** the fan's journey is Lost set by the fan and the app infers Tracking
- **THEN** the journey is not replaceable

#### Scenario: Entry after a lost presale

- **WHEN** the fan's journey is Lost set by the fan and the platform records Applied for a new lottery entry
- **THEN** the journey is replaceable

#### Scenario: Entry announced after the purchase

- **WHEN** the fan's journey is Paid set by the platform and the platform records Applied
- **THEN** the journey is not replaceable

### Requirement: Lost set by the platform replaces only Tracking or Applied

Lost set by the platform SHALL replace a journey at Tracking or Applied, whoever set it, and SHALL NOT replace a journey at Unpaid, Paid or Lost.

#### Scenario: Loss of an applied journey

- **WHEN** the fan's journey is Applied set by the platform and the platform records Lost
- **THEN** the journey is replaceable

#### Scenario: Loss after the fan secured a ticket elsewhere

- **WHEN** the fan's journey is Paid set by the fan and the platform records Lost
- **THEN** the journey is not replaceable

#### Scenario: Loss the fan already recorded

- **WHEN** the fan's journey is Lost set by the fan and the platform records Lost
- **THEN** the journey is not replaceable
