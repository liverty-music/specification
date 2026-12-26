## ADDED Requirements

### Requirement: Being sold

A listing SHALL be being sold while it is Listed and allocated to a Won ResaleEntry: a draw gave it to another fan, whose payment is not completed yet. It stops being sold when that fan's Order is issued, which makes the listing Sold, when the entry becomes Lost, which makes the listing free again, or when the listing becomes Cancelled. While a listing is being sold its Ticket admits no one, because the other fan has priority (entity/ticket "A ticket is admissible only once and only while Issued").

#### Scenario: Won entry being charged
- **WHEN** a Listed listing is allocated to a Won ResaleEntry
- **THEN** it is being sold

#### Scenario: Never allocated
- **WHEN** a Listed listing has no ResaleEntry
- **THEN** it is not being sold

#### Scenario: Winner became Lost
- **WHEN** the ResaleEntry a Listed listing is allocated to is Lost
- **THEN** the listing is not being sold

#### Scenario: Sale completed
- **WHEN** a listing is Sold to the Won ResaleEntry it is allocated to
- **THEN** it is not being sold

## MODIFIED Requirements

### Requirement: Close time

A listing's close time SHALL be 4 hours before its Ticket's event's current start time. This time is also called the event's resale deadline. The event's last resale draw runs at it, so nothing is listed, applied for or left open after it. Admission opens 3 hours before the start time (entity/scanner "Admission window"), so the fans who win at the last draw are charged in the hour between the two, before anyone is admitted.

#### Scenario: Event with an open time
- **WHEN** the event opens its doors at 18:00 and starts at 19:00
- **THEN** the close time is 15:00 that day

#### Scenario: Event without an open time
- **WHEN** the event has no open time and starts at 14:00
- **THEN** the close time is 10:00 that day

#### Scenario: Event abroad
- **WHEN** an event at a Venue in Europe/London starts at 19:30 London time
- **THEN** the close time is 15:30 London time that day

#### Scenario: Start shortly after midnight
- **WHEN** an event on 10 November starts at 02:00
- **THEN** the close time is 22:00 on 9 November

### Requirement: Open and expired

A listing SHALL be open at a time when it is Listed and the time is before its close time. A Listed listing at or after its close time that is not being sold SHALL be expired: it can no longer be withdrawn, and its Ticket stays the user's, except that the event's last draw still allocates it ("Free for a draw"). A listing that is being sold SHALL NOT be expired, because its sale is still being completed.

#### Scenario: Before the close time
- **WHEN** a Listed listing with the close time 16:00 is checked at 15:59
- **THEN** it is open

#### Scenario: At the close time
- **WHEN** the same listing is checked at 16:00
- **THEN** it is expired and not open

#### Scenario: Sold listing
- **WHEN** a Sold listing is checked before its close time
- **THEN** it is not open

#### Scenario: Being sold after the close time
- **WHEN** a listing with the close time 16:00 was allocated at the last draw and is checked at 16:05 while the winning fan is being charged
- **THEN** it is neither open nor expired

### Requirement: Free for a draw

A listing SHALL be free for a draw at a time when all of these hold:
- it is Listed;
- no ResaleEntry is allocated to it, or the entry allocated to it is Lost;
- its Ticket is Issued and has no admit time;
- the time is before the admission window of its Ticket's event opens (entity/scanner "Admission window"), so the event's last draw can still allocate it when it runs late.

Only a free listing can be allocated by a draw. A listing SHALL be withdrawable only while it is open and free for a draw.

#### Scenario: Never allocated
- **WHEN** an open listing has no entry
- **THEN** it is free for a draw

#### Scenario: Won by an entry being charged
- **WHEN** an open listing is allocated to a Won entry
- **THEN** it is not free

#### Scenario: Winner could not be charged
- **WHEN** an open listing's entry became Lost after it won
- **THEN** it is free for the next draw

#### Scenario: Last draw running late
- **WHEN** a listing was never allocated, its close time is 15:00, admission opens at 16:00 and the time is 15:20
- **THEN** it is free for a draw, and it is not withdrawable

#### Scenario: Admission has opened
- **WHEN** a listing was never allocated, admission opens at 16:00 and the time is 16:00
- **THEN** it is not free for a draw

#### Scenario: Ticket admitted
- **WHEN** the Ticket of a Listed listing has an admit time
- **THEN** the listing is not free for a draw
