## ADDED Requirements

### Requirement: The app starts with the configuration of its own build
A page SHALL NOT start with a configuration that the service worker kept for another build while the network answers. When the network fails, the app SHALL start with the configuration last read, so that it still opens without a connection after the worker was updated.

#### Scenario: First start after a release
- **WHEN** a page of a new release loads while the service worker of the previous release is still in control
- **THEN** the page reads the configuration from the network

#### Scenario: Without a connection after an update
- **WHEN** the service worker keeps only the configuration an earlier build read, and the fan opens the app without a connection
- **THEN** the app starts with that configuration
