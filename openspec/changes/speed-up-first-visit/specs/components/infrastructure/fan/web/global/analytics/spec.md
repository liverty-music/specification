## ADDED Requirements

### Requirement: Analytics does not delay Discovery's first artist name
When the app is opened on Discovery, the analytics SDK and the session recorder SHALL start loading only after the first artist name is drawn, or after 10 s when none is drawn. Events captured before the SDK is ready SHALL be kept and sent once it is.

#### Scenario: A fan opens Discovery
- **WHEN** a fan opens the app on Discovery and no artist name is drawn yet
- **THEN** the analytics SDK is not requested
- **AND** it is requested once the first artist name is drawn

#### Scenario: Discovery draws no artist name
- **WHEN** 10 s pass on Discovery without an artist name
- **THEN** the analytics SDK is requested
