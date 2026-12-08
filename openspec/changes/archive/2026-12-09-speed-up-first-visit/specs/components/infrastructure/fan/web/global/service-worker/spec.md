## ADDED Requirements

### Requirement: The service worker caches only the fan app's code
The code the service worker caches ahead of use SHALL contain no module of the admin or organizer console.

#### Scenario: The fan app is built
- **WHEN** a production build of the fan app is made
- **THEN** no chunk its service worker caches ahead of use holds a module of the admin or organizer console
