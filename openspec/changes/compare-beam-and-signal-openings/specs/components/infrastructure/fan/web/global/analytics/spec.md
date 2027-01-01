## MODIFIED Requirements

### Requirement: Events captured before the analytics SDK is ready are kept
The first 100 events the app itself captures before the analytics SDK is ready SHALL be kept and sent once it is, and later ones dropped; signing out discards the kept ones. Once the SDK is ready, kept events that are still unsent when the fan leaves or hides the app SHALL be sent at that moment. A visit that ends before the SDK is ready sends nothing, except that a start of sign-up or sign-in is kept on the device and sent when the SDK next loads (`stories/sign-up-or-sign-in`).

#### Scenario: An event before the SDK is ready
- **WHEN** the app captures an event before the SDK is ready
- **THEN** the event is sent once the SDK is ready

#### Scenario: A visit ends before the SDK is ready
- **WHEN** the app captures an event and the fan closes the app before the SDK is ready
- **THEN** the event is not sent

#### Scenario: A visit ends while kept events are being sent
- **WHEN** the fan leaves or hides the app after the SDK became ready and before every kept event was sent
- **THEN** the remaining kept events are sent, each once

#### Scenario: More than 100 events before the SDK is ready
- **WHEN** the app captures 150 events before the SDK is ready
- **THEN** the first 100 are sent once it is

#### Scenario: Signing out before the SDK is ready
- **WHEN** the fan signs out after the app captured an event and before the SDK is ready
- **THEN** the event is not sent
