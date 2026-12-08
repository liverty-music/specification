## ADDED Requirements

### Requirement: The service worker caches only the fan app's code
The code the service worker caches ahead of use SHALL contain no module of the admin or organizer console.

#### Scenario: A build would put console code in the cache
- **WHEN** a build writes a chunk holding admin or organizer code where the service worker caches it
- **THEN** the build fails and names the chunk
