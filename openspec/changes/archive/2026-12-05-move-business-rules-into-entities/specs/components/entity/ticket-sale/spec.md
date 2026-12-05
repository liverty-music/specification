## ADDED Requirements

### Requirement: Due for its draw

An Organizer's Lottery sale's draw SHALL be due at an instant when its end time is at least 1 minute before that instant. Whether entries are left to draw is the sale's "Drawn lottery" question, not this one.

#### Scenario: Closed two minutes ago

- **WHEN** a Lottery sale ended 2 minutes before the instant
- **THEN** its draw is due

#### Scenario: Closed exactly one minute ago

- **WHEN** a Lottery sale ended 1 minute before the instant
- **THEN** its draw is due

#### Scenario: Just closed

- **WHEN** a Lottery sale ended 30 seconds before the instant
- **THEN** its draw is not due

#### Scenario: Lottery still open

- **WHEN** a Lottery sale's end time is after the instant
- **THEN** its draw is not due

### Requirement: Pending milestone within a lookahead and a lookback

A TicketSale SHALL have a pending milestone at an instant, within a lookahead and a lookback, when its start time is no later than the instant plus the lookahead and its end time is no earlier than the instant minus the lookback.

#### Scenario: Opened days ago, closes tomorrow

- **WHEN** a sale opened 10 days before the instant and ends the day after it
- **THEN** it has a pending milestone

#### Scenario: Opens beyond the lookahead

- **WHEN** the lookahead is 7 days and a sale opens 10 days after the instant
- **THEN** it has no pending milestone

#### Scenario: All milestones long past

- **WHEN** the lookback is 2 hours and a sale ended 3 hours before the instant
- **THEN** it has no pending milestone

#### Scenario: Latest milestone just past

- **WHEN** the lookback is 2 hours and a sale ended 1 hour before the instant
- **THEN** it has a pending milestone

### Requirement: Time zone of a discovered sale

A sale found on an artist's pages SHALL take, given the time zone read from its pages (stated or implied, as the search reports it) and the time zone given with its Series, the time zone read from its pages, and only when the pages give none, the time zone given with its Series. A zone read from the pages that is not a time zone (such as "JST") SHALL NOT fall back to the Series' time zone. When neither gives one, or the one taken is not a time zone ("Every sale has a time zone"), the sale SHALL have no time zone and SHALL NOT be kept.

#### Scenario: Zone the page implies

- **WHEN** a page for a Taipei show gives a sale's times in Taipei time and the Series was given with Asia/Tokyo
- **THEN** the sale's time zone is Asia/Taipei

#### Scenario: Zone taken from the series

- **WHEN** a page implies no time zone and the Series was given with Europe/London
- **THEN** the sale's time zone is Europe/London

#### Scenario: No zone anywhere

- **WHEN** a page implies no time zone and the Series was given without one
- **THEN** the sale is not kept

#### Scenario: Zone read that is not a time zone

- **WHEN** the zone read from the pages is "JST" and the Series was given with Asia/Tokyo
- **THEN** the sale is not kept

### Requirement: Result date kept from the pages

A day that the pages state as a lottery's result announcement SHALL be kept as a discovered sale's result date only when the sale is a Lottery sale and the day is no earlier than the calendar day of the sale's end time in the sale's time zone ("Only a discovered lottery has a result date"). Otherwise the sale SHALL be kept without a result date: a result date that cannot be kept drops the date, never the sale.

#### Scenario: Result day after the close

- **WHEN** the pages state the result day 3 November for a lottery closing on 22 October 23:59
- **THEN** the sale's result date is 3 November

#### Scenario: Result day on a first-come sale

- **WHEN** the pages state a result day for a FirstCome sale
- **THEN** the sale is kept without a result date

#### Scenario: Result day before the close

- **WHEN** the pages state the result day 20 October for a lottery closing on 22 October
- **THEN** the sale is kept without a result date

### Requirement: A discovered sale is stored only with a start and an end time

A sale found by discovery SHALL be storable only when both its start time and its end time are known. A sale whose start time or end time is unknown SHALL be skipped: it is not stored, and skipping it is not an error, because its pages did not give the window ("Every sale has a start and an end time").

#### Scenario: Both times known

- **WHEN** a discovered sale opens on 1 November 12:00 and closes on 5 November 23:59
- **THEN** it is storable

#### Scenario: Unknown start

- **WHEN** a discovered sale has no start time
- **THEN** it is skipped

#### Scenario: First-come sale until sold out

- **WHEN** a discovered FirstCome sale has no end time
- **THEN** it is skipped
