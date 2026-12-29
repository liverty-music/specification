# Spec Delta

## ADDED Requirements

### Requirement: Text files are compressed before they are served

The web servers of the fan, admin, organizer and reception apps SHALL send every text file of a build that is the same for each request from a copy the build has already compressed with brotli, to a browser that accepts it. This includes files outside `/assets/`, such as the service worker. A page, written for each request, and `/config.json`, which each environment replaces, SHALL be compressed when they are requested.

#### Scenario: The service worker is requested

- **WHEN** a browser that accepts brotli requests `/sw.js`
- **THEN** the response is the build's brotli copy, and its decompressed content equals the build's `sw.js`

#### Scenario: The configuration of the environment

- **WHEN** an environment has replaced `/config.json` and a browser that accepts brotli requests it
- **THEN** the response holds the environment's configuration, not the build's

### Requirement: One web server instance serves 17 first visits a second

A first visit asks the fan app's web server for the page and for the files whose names stay the same across releases; the edge cache answers the rest. With the CPU and memory it has in production, one instance of the web server SHALL serve 17 first visits a second, the rate of 10,000 guests in 10 minutes, with fewer than 1% of the requests failing and 95% answered within 500 milliseconds.

#### Scenario: First visits at the launch rate

- **WHEN** 17 first visits a second reach one instance of the fan app's web server for 60 seconds
- **THEN** fewer than 1% of the requests fail and 95% are answered within 500 milliseconds
