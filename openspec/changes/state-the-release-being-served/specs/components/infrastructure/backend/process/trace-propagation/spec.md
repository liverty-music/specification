## ADDED Requirements

### Requirement: A trace names the release that recorded it

Every backend process SHALL state the version of the release it runs in the traces it records. While the owner holds a release of the fan API, the fan API of the preview address SHALL state the held release and the fan API that fans use SHALL go on stating its own, so that a failed request of the held release is not counted under the release fans use.

#### Scenario: Held fan API

- **WHEN** fans use release 1.212.0 of the fan API and the owner holds 1.213.0
- **THEN** the traces of the preview address's fan API state 1.213.0, and those of the fan API that fans use state 1.212.0

#### Scenario: Job of a release

- **WHEN** a scheduled job of release 1.212.0 runs
- **THEN** the trace of the run states 1.212.0
