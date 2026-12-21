# components/usecase/ticket-sale/discover-on-tracking Specification

## Purpose
TicketSaleDiscoveryUseCase.DiscoverOnTracking runs ticket sale discovery for the artists of an event's concert as soon as a fan starts tracking the event, so the fan hears about a sale of that tour without waiting for the daily run.

```mermaid
sequenceDiagram
autonumber
participant UC as TicketSaleDiscoveryUseCase.DiscoverOnTracking
participant Concert
Note over UC: on TicketJourney.StatusChanged
break the new status is not Tracking
  Note over UC: succeed, do nothing
end
UC->>Concert: ListByIDs "the journey's event"
break the event is not a concert
  Note over UC: succeed, do nothing
end
loop each performing artist
  UC->>UC: DiscoverForArtist "trigger tracking"
end
```

## Requirements

### Requirement: Runs for each journey that becomes Tracking

DiscoverOnTracking SHALL run once for each status change that TicketJourney announces (TicketJourney.StatusChanged), with the journey it carries. When the journey's new status is not Tracking, it SHALL succeed without doing anything. A change to Tracking set by the fan and one set by inference SHALL both start it, and so SHALL a change of who set Tracking, because the announcement does not say whether the status was Tracking before.

#### Scenario: Fan starts tracking
- **WHEN** a fan sets Tracking on an event they had no journey for
- **THEN** DiscoverOnTracking runs discovery for the artists of that event's concert

#### Scenario: Tracking inferred from the calendar
- **WHEN** a fan adds a concert to their calendar and InferTracking records Tracking set by inference
- **THEN** DiscoverOnTracking runs discovery for the artists of that concert

#### Scenario: Other status
- **WHEN** a fan's journey changes to Applied
- **THEN** DiscoverOnTracking succeeds and no discovery runs

### Requirement: Discovery runs for each artist of the concert under the daily rules

DiscoverOnTracking SHALL read the journey's event as a concert (Concert.ListByIDs) and run DiscoverForArtist, with the trigger tracking, for each of the concert's performing artists, one at a time. DiscoverForArtist decides which series qualify by its own rules, so a series searched within the last 10 days, a series with a sale not yet over and a series with an Organizer are not searched again. When the event is not a concert, DiscoverOnTracking SHALL succeed without running discovery.

#### Scenario: Series never searched
- **WHEN** a fan starts tracking an event of a series that was never searched and has no sale
- **THEN** the series is searched at once and a sale found for it is stored and announced to the fans tracking the events it is for

#### Scenario: Series searched three days ago
- **WHEN** a fan starts tracking an event of a series last searched 3 days ago
- **THEN** DiscoverForArtist runs and does not search that series

#### Scenario: Two performers
- **WHEN** a fan starts tracking a concert performed by artists A and B
- **THEN** DiscoverForArtist runs for A and then for B

#### Scenario: Event that is not a concert
- **WHEN** the journey's event is not a concert
- **THEN** DiscoverOnTracking succeeds and no discovery runs

### Requirement: A failure is retried without affecting the journey

When the concert cannot be read, or DiscoverForArtist fails for an artist, DiscoverOnTracking SHALL fail, so the announced status change is processed again; on the retry DiscoverForArtist does not search again a series whose search was already recorded. A search that fails with Unavailable or DeadlineExceeded SHALL fail with Internal and the text of that failure. The journey has already been stored and answered, and no failure here SHALL change it.

#### Scenario: Search fails
- **WHEN** the search for the tracked event's artist fails with Unavailable
- **THEN** DiscoverOnTracking fails with Internal and the text of the failure, the fan's journey stays Tracking, and the status change is not delivered again after a minute

#### Scenario: Concert cannot be read
- **WHEN** the tracked event's concert cannot be read because the database is unavailable
- **THEN** DiscoverOnTracking fails with Unavailable, so the status change is delivered again after a minute

#### Scenario: Retry after a recorded search
- **WHEN** a status change is processed again after the series' search was recorded
- **THEN** the series is not searched a second time
