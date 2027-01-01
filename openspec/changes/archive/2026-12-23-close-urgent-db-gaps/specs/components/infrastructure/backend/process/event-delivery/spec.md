## MODIFIED Requirements

### Requirement: An announcement is delivered at least once under one id

Every recorded announcement SHALL be delivered to its receivers, also when a backend process stops between recording and delivery. An announcement SHALL stay recorded until it was delivered itself: a failed delivery of one announcement SHALL NOT remove another. The id an announcement gets when it is recorded SHALL be the id of every delivery of it. Receivers SHALL treat deliveries with the same id as one announcement.

#### Scenario: Process stops before delivery

- **WHEN** a process stops after a change and its announcement were recorded and before the announcement was delivered
- **THEN** the announcement is delivered after the process starts again

#### Scenario: Delivery fails between two announcements

- **WHEN** three announcements are recorded, the first is delivered, and the delivery of the second keeps failing for longer than 30 seconds
- **THEN** the second and the third stay recorded, and both are delivered once delivery works again

#### Scenario: Delivered twice

- **WHEN** an announcement is delivered, and delivered again with the same id because the delivery was not confirmed
- **THEN** each receiver acts on it once and product analytics records it once
