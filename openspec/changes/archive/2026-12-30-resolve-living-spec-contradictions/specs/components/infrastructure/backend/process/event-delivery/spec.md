## MODIFIED Requirements

### Requirement: A delivery that does not start is reported

An announcement that has not been handed to its receivers, or a receiver that has not started, SHALL be reported for an admin when it has been held up for 10 minutes: nothing that waits in the same queue has started in that time, or a workflow worker took it that long ago and does not go on with it. The report SHALL hold the event, the time it was recorded and, for a receiver that has not started, that receiver.

#### Scenario: Event unknown for 10 minutes

- **WHEN** an announcement waits for 10 minutes because the running workflow worker does not know its event
- **THEN** an admin is alerted with the event and the time it was recorded
