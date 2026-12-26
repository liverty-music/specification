## MODIFIED Requirements

### Requirement: Draw times of an event

An event's resale draws SHALL run at 12:00 in the time zone of the event's Venue on every day before the event's day, as long as that is before the event's resale deadline, and once at the event's resale deadline (entity/resale-listing "Close time"), which is the last draw of the event. The days are the calendar days at the Venue (entity/venue "Current date at a venue").

#### Scenario: Day before the event
- **WHEN** an event starts at 19:00 on 10 November
- **THEN** a draw runs at 12:00 on 9 November and it is not the last draw

#### Scenario: Evening show
- **WHEN** an event starts at 19:00 on 10 November, so its resale deadline is 15:00
- **THEN** the last draw runs at 15:00 on 10 November and no draw runs at 12:00 that day

#### Scenario: Matinee
- **WHEN** an event starts at 14:00 on 10 November, so its resale deadline is 10:00
- **THEN** the last draw runs at 10:00 on 10 November and no draw runs at 12:00 that day

#### Scenario: Event abroad
- **WHEN** an event at a Venue in Europe/London starts at 19:30 on 10 November 2026
- **THEN** a draw runs at 12:00 London time on 9 November, which is 21:00 in Japan time, and the last draw runs at 15:30 London time on 10 November

#### Scenario: Start shortly after midnight
- **WHEN** an event on 10 November starts at 02:00, so its resale deadline is 22:00 on 9 November
- **THEN** a draw runs at 12:00 on 9 November and the last draw runs at 22:00 on 9 November
