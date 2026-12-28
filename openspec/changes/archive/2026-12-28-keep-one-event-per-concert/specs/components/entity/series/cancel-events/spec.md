## MODIFIED Requirements

### Requirement: Cancel published events, remove drafts

CancelEvents SHALL take a Series and one or more of its Events and, together or not at all, make each given PUBLISHED Event CANCELLED, keeping it, and discard the EventDraft of each given DRAFT Event (EventDraft, "Discarding keeps what discovery found"). When the Series is then left with no Event, it SHALL remove the Series. It SHALL return the ids of the Events it made CANCELLED.

#### Scenario: One date of a tour cancelled
- **WHEN** one of three PUBLISHED Events of a Series is given
- **THEN** that Event is CANCELLED and kept, its id is returned, and the other two stay PUBLISHED

#### Scenario: Whole draft discarded
- **WHEN** every Event of a Series is DRAFT and all are given
- **THEN** the Events and the Series are removed and no id is returned

#### Scenario: Published and draft dates together
- **WHEN** a PUBLISHED Event and a DRAFT Event of a Series are given
- **THEN** the PUBLISHED Event is CANCELLED, the DRAFT Event is removed, and only the cancelled id is returned

#### Scenario: Discovered event no longer prepared
- **WHEN** a given DRAFT Event is in the catalog
- **THEN** the Series no longer has it, and fans still see it as discovery found it
