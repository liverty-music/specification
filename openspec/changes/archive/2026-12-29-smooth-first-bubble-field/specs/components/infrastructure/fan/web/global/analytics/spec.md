## ADDED Requirements

### Requirement: Events state the app's release
Every analytics event sent from a page of the fan app SHALL state the release version of the app that sent it, the same one Settings shows, including after the fan turns analytics off and on again or signs out. An app without a release version (a local build) SHALL leave it out. Events the service worker sends, which run outside any page, do not state it.

#### Scenario: Event of a released app
- **WHEN** a fan uses release v1.214.0 and an event is sent
- **THEN** the event states release v1.214.0

#### Scenario: Release after analytics is turned off and on again
- **WHEN** a fan turns analytics off and then on again in Settings, and an event is sent
- **THEN** the event states the release of the app

#### Scenario: Local build
- **WHEN** the app runs without a release version and an event is sent
- **THEN** the event carries no release version

#### Scenario: First start after a release
- **WHEN** a device loads a page of release v1.215.0 while the service worker of v1.214.0 is still in control, and an event is sent
- **THEN** the event states release v1.215.0
