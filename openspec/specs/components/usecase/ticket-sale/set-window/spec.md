# components/usecase/ticket-sale/set-window Specification

## Purpose
TicketSaleUseCase.SetWindow lets an Organizer move the start and end times, read in a time zone, of one of its TicketSales: a lottery sale until its window opens, a first-come sale at any time.

```mermaid
sequenceDiagram
autonumber
participant UC as TicketSaleUseCase.SetWindow
participant TicketSale
participant Series
participant Event
UC->>TicketSale: Get
break sale does not exist
  Note over UC: fail with NotFound
end
Note over UC: one change of the Series, its Events and its sales by an Organizer at a time
UC->>Series: GetAuthored
break another Organizer owns the Series
  Note over UC: fail with PermissionDenied
end
break Lottery sale already open
  Note over UC: fail with FailedPrecondition
end
break window breaks the TicketSale rules
  Note over UC: fail with InvalidArgument
end
loop each event the sale names
  UC->>Event: GetEventStartTime
end
break time zone is not that of any of the events' Venues
  Note over UC: fail with InvalidArgument
end
break end time not allowed for the events' start times
  Note over UC: fail with FailedPrecondition
end
loop each event the sale names
  UC->>TicketSale: ListByEvent
end
break new window overlaps another sale
  Note over UC: fail with FailedPrecondition
end
UC->>TicketSale: SetWindow
Note over UC: return the updated sale with its events
```

## Requirements

### Requirement: Only the Series' Organizer moves the window

SetWindow SHALL take the caller's Organizer, a sale, a start time and an end time, each a local date-time, the time zone in which both are read, and the current time. It SHALL read the sale with TicketSale.Get, failing with NotFound when it does not exist, read its Series with Series.GetAuthored, and fail with PermissionDenied when the calling Organizer does not own that Series.

#### Scenario: Another Organizer's sale
- **WHEN** an Organizer moves the window of a sale on a Series owned by a different Organizer
- **THEN** SetWindow fails with PermissionDenied and nothing changes

#### Scenario: Unknown sale
- **WHEN** the sale does not exist
- **THEN** SetWindow fails with NotFound

### Requirement: A lottery sale's window changes only before it opens

SetWindow SHALL fail with FailedPrecondition, changing nothing, when the sale's method is Lottery and the current time is at or after its current start time, so no fan's entry is made under a window that later moves. A FirstCome sale's window SHALL be changeable at any time.

#### Scenario: Lottery sale before it opens
- **WHEN** a Lottery sale opening on 1 November is moved on 25 October to open on 2 November
- **THEN** the window is changed

#### Scenario: Lottery sale already open
- **WHEN** a Lottery sale that opened on 1 November is moved on 3 November
- **THEN** SetWindow fails with FailedPrecondition and nothing changes

#### Scenario: First-come sale extended while on sale
- **WHEN** a FirstCome sale that opened on 1 November has its end moved later on 3 November, still no later than the event's start time
- **THEN** the window is changed

### Requirement: The new window keeps the sale rules

SetWindow SHALL fail with InvalidArgument when the window or the time zone breaks the TicketSale rules. It SHALL read the start time of each event the sale names, with the time zone of the event's Venue, with Event.GetEventStartTime, and SHALL fail with InvalidArgument when the given time zone is not the time zone of the Venue of at least one of those events.

#### Scenario: Time zone of another event's Venue
- **WHEN** a sale names an event at a Venue in Asia/Tokyo and an event at a Venue in Asia/Seoul, and its window is moved in the time zone Asia/Seoul
- **THEN** the window and the time zone Asia/Seoul are stored

#### Scenario: Time zone of no event's Venue
- **WHEN** a sale names only events at Venues in Asia/Tokyo and its window is moved in the time zone Europe/London
- **THEN** SetWindow fails with InvalidArgument and nothing changes

### Requirement: The new window ends in time for the sale's events

SetWindow SHALL fail with FailedPrecondition when, for a Lottery sale, the new window's end time is not before the start time of every event the sale names, or, for a FirstCome sale, the end time is after the start time of any event the sale names.

#### Scenario: Ends after the show starts
- **WHEN** the event starts at 19:00 on 20 November and a FirstCome sale's end is moved to 19:30 the same day
- **THEN** SetWindow fails with FailedPrecondition and nothing changes

### Requirement: The new window overlaps no other sale of its events

SetWindow SHALL read the other sales of each event the sale names with TicketSale.ListByEvent and fail with FailedPrecondition when the new window overlaps the window of any of them; the sale's own current window is not compared. Only when none of SetWindow's checks fails SHALL it store the window and its time zone with TicketSale.SetWindow and return the updated sale with its events.

#### Scenario: Moved onto another sale
- **WHEN** an event's presale runs from 1 to 10 November and its general sale is moved to start on 8 November
- **THEN** SetWindow fails with FailedPrecondition and nothing changes

#### Scenario: Moved within its own window
- **WHEN** a sale running from 1 to 10 November, alone on its events, is moved to run from 2 to 9 November
- **THEN** the window is changed

### Requirement: The checks and the change take effect together

What SetWindow checked about the sale, its Events and their other sales SHALL still hold when the window is stored: SetWindow runs one after the other with every other change of the same Series, of its Events and of its sales by an Organizer.

#### Scenario: Moved while another sale is created
- **WHEN** a sale's window is moved to 1 to 10 December while a new sale from 5 to 15 December is created for the same event
- **THEN** one of the two is stored and the other fails with FailedPrecondition
