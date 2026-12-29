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

DiscoverOnTracking SHALL read the journey's event as a concert (Concert.ListByIDs) and run DiscoverForArtist, with the trigger tracking, for each of the concert's performing artists, one at a time, so a series two of them share is searched once. A search that fails for one artist SHALL NOT keep the next from being searched. When the event is not a concert, DiscoverOnTracking SHALL succeed without running discovery.

#### Scenario: Series never searched
- **WHEN** a fan starts tracking an event of a series that was never searched and has no sale
- **THEN** the series is searched at once and a sale found for it is stored and announced to the fans tracking the events it is for

#### Scenario: Two performers
- **WHEN** a fan starts tracking a concert performed by artists A and B
- **THEN** DiscoverForArtist runs for A and then for B, and a series of both is searched only with A

#### Scenario: One performer's search fails
- **WHEN** a fan starts tracking a concert performed by artists A and B, and the search for A fails
- **THEN** B is searched and its sales are stored

#### Scenario: Event that is not a concert
- **WHEN** the journey's event is not a concert
- **THEN** DiscoverOnTracking succeeds and no discovery runs

### Requirement: Runs started by tracking do not search a series twice

The runs that tracking starts for one artist SHALL run one after the other, so a run that waited for another finds its search recorded. DiscoverForArtist decides which series qualify by its own rules, so a series searched within the last 10 days, a series with a sale not yet over and a series with an Organizer are not searched again.

#### Scenario: Series searched three days ago
- **WHEN** a fan starts tracking an event of a series last searched 3 days ago
- **THEN** DiscoverForArtist runs and does not search that series

#### Scenario: Two fans at the same time
- **WHEN** two fans start tracking the same event, whose series was never searched, at the same time
- **THEN** the series is searched once

### Requirement: A failure is retried without affecting the journey

When the tracked event's concert cannot be read because the database is unavailable, DiscoverOnTracking SHALL fail with Unavailable, so the announced status change is processed again. On a retry DiscoverForArtist does not search again a series whose search was already recorded. The journey has already been stored and answered, and no failure of DiscoverOnTracking SHALL change it.

#### Scenario: Concert cannot be read
- **WHEN** the tracked event's concert cannot be read because the database is unavailable
- **THEN** DiscoverOnTracking fails with Unavailable, so the status change is delivered again

#### Scenario: Retry after a recorded search
- **WHEN** a status change is processed again after the series' search was recorded
- **THEN** the series is not searched a second time

### Requirement: A search that times out or is unavailable is made at most 3 times

A search of DiscoverOnTracking that fails with Unavailable or DeadlineExceeded SHALL be made again after a minute and then after two more, at most 3 times in all, counted again from the first when the workflow worker restarts, because the external service bills a search that times out.

#### Scenario: Search fails for the moment
- **WHEN** the search for the tracked event's artist fails with Unavailable and succeeds a minute later
- **THEN** the sales found are stored and no admin is told

### Requirement: A search that finally fails ends without an admin report

When the third try of a search of DiscoverOnTracking fails with Unavailable or DeadlineExceeded, or a search fails for a reason other than these, the discovery for that artist SHALL end with the text of that failure as its result and SHALL NOT be reported for an admin, who could do nothing about it: the daily run searches the series again.

#### Scenario: Search fails
- **WHEN** the search for the tracked event's artist fails with Unavailable three times
- **THEN** the discovery for that artist ends with the text of the failure, no admin is told, the fan's journey stays Tracking, and the search is not made a fourth time
