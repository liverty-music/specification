## RENAMED Requirements

- FROM: `### Requirement: The audience is the fans tracking the series`
- TO: `### Requirement: The audience is the fans tracking the sale's events`

## MODIFIED Requirements

### Requirement: The audience is the fans tracking the sale's events

AnnounceDiscoveredSale SHALL announce the sale to exactly the fans returned by TicketJourney.ListUserIDsTrackingEvents for the events the sale names, and to nobody else. When the sale is series-wide it SHALL announce to exactly the fans returned by TicketJourney.ListUserIDsTrackingSeries for the sale's series. A sale that names no event and is not series-wide is for no event, and SHALL be announced to nobody. When the list is empty it SHALL succeed without announcing. A fan whose profile cannot be read SHALL be skipped and the others SHALL still be announced to.

#### Scenario: Tracking fan
- **WHEN** the sale is series-wide and ListUserIDsTrackingSeries returns a fan for the series
- **THEN** the fan receives the announcement

#### Scenario: Presale for two dates does not reach a fan tracking another date
- **WHEN** a presale names the Miyagi and Kanagawa events of a tour, fan A tracks the Miyagi event and fan B tracks only the Fukuoka event
- **THEN** fan A receives the announcement and fan B does not

#### Scenario: Series-wide sale reaches the whole series
- **WHEN** a sale is series-wide, fan A tracks the tour's Miyagi event and fan B tracks only its Fukuoka event
- **THEN** both fans receive the announcement

#### Scenario: Sale for no event
- **WHEN** a sale names no event and is not series-wide because the events it named were deleted
- **THEN** nothing is announced and AnnounceDiscoveredSale succeeds

#### Scenario: Nobody tracking
- **WHEN** the list of fans for the sale returns no fan
- **THEN** nothing is announced and AnnounceDiscoveredSale succeeds

#### Scenario: Profile unreadable
- **WHEN** one of two tracking fans' profile cannot be read
- **THEN** the other fan still receives the announcement

### Requirement: The announcement opens the recipient's tracked event

Each recipient's announcement SHALL link to that recipient's linked event as the Notification entity renders it, as returned by the list of fans for the sale (TicketJourney.ListUserIDsTrackingEvents, or ListUserIDsTrackingSeries when the sale is series-wide) (the event's entry on the timetable for a discovered concert, which has no concert page), so that tapping it opens that event's detail sheet. The link and the grouping tag do not depend on the language. Repeated deliveries of the same sale's announcement SHALL replace each other on the device.

#### Scenario: Two fans tracking different shows
- **WHEN** fan A tracks the series' Osaka event and fan B tracks its Tokyo event
- **THEN** fan A's announcement opens the Osaka event and fan B's opens the Tokyo event
