## ADDED Requirements

### Requirement: The sign-in service shows its metrics to nobody outside

The public address of the sign-in service SHALL NOT answer with the service's own metrics, such as how often each of its operations is called. A request for them SHALL be answered as not found.

#### Scenario: Metrics asked for from outside

- **WHEN** anyone requests the metrics path of the sign-in service on its public address
- **THEN** the answer is 404 and holds no metric
