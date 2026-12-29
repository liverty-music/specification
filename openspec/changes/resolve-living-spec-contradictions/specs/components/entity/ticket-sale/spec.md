## MODIFIED Requirements

### Requirement: The events a sale is for

A discovered sale SHALL be stored either naming the events of its Series its pages say it is for, or series-wide, when the pages do not say which, and then it is for every event of its Series; it SHALL NOT be both. It is neither only after every event it named was deleted or merged away. A sale SHALL be for an event when it names that event, or when it is series-wide and the event belongs to its Series. No sale SHALL name an event of another Series.

#### Scenario: Series-wide discovered sale
- **WHEN** a discovered sale of a Series with five events is series-wide
- **THEN** the sale is valid and is for all five events, and for an event added to the Series later

#### Scenario: Discovered sale that is both
- **WHEN** a discovered sale names an event and is series-wide
- **THEN** the sale is invalid

#### Scenario: Event of another Series
- **WHEN** an Organizer's sale or a discovered sale names an event of another Series
- **THEN** the sale is invalid
