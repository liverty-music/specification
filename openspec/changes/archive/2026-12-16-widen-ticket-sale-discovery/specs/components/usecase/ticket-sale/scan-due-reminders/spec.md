## MODIFIED Requirements

### Requirement: The audience is the fans tracking the sale

For each stage of a sale ScanDueReminders SHALL consider exactly the fans returned by TicketJourney.ListUserIDsTrackingEvents for the events the sale names. For a series-wide discovered sale it SHALL consider exactly the fans returned by TicketJourney.ListUserIDsTrackingSeries for the sale's series, and for a sale that names no event and is not series-wide it SHALL consider nobody. Each fan comes with their linked event, and nobody else is considered. A fan whose profile cannot be read SHALL be skipped.

#### Scenario: Tracking fan
- **WHEN** a discovered sale is series-wide, ListUserIDsTrackingSeries returns a fan for the sale's series and the `APPLY_OPEN` stage is due
- **THEN** a reminder is requested for that fan

#### Scenario: Discovered sale for some events of the tour
- **WHEN** a discovered lottery names the tour's Miyagi and Kanagawa events, fan A tracks the Miyagi event and fan B tracks only the Fukuoka event
- **THEN** reminders for that lottery are requested for fan A and not for fan B

#### Scenario: Sale for no event
- **WHEN** a discovered lottery names no event and is not series-wide because the events it named were deleted, and the `APPLY_OPEN` stage is due
- **THEN** no reminder is requested for any fan

#### Scenario: Organizer's sale for some events of the tour
- **WHEN** an Organizer's lottery names the tour's Tokyo event only, fan A tracks the Tokyo event and fan B tracks only the Osaka event
- **THEN** reminders for that lottery are requested for fan A and not for fan B

#### Scenario: Fan no longer listed
- **WHEN** a fan was listed on an earlier run but the list of fans for the sale no longer returns them when a lottery's closing reminder becomes due
- **THEN** no `APPLY_CLOSE_24H` reminder is requested for that fan
