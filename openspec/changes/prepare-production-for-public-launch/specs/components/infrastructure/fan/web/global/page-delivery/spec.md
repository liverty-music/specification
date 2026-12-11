# Spec Delta

## ADDED Requirements

### Requirement: Built files come from the edge cache and a release shows on the next load

The app's built scripts, styles, fonts and images, whose file names change with their content, SHALL be served from the load balancer's edge cache once one browser has asked for them. A page document SHALL NOT be served from the cache after a release replaced it, so a browser that loads the app after a release finishes gets the new release.

#### Scenario: A built file asked for twice

- **WHEN** two browsers ask for the same built script one after the other
- **THEN** the second answer comes from the edge cache, not from the app's server

#### Scenario: Load after a release

- **WHEN** a release of the fan web app has finished and a browser without the app in its service worker loads a page
- **THEN** the page document and the scripts it loads are those of the new release

### Requirement: Files whose names do not change are checked before reuse

A file that keeps its name across releases, such as a page document, the service worker, the app manifest or an icon, SHALL be served so that a browser or a cache asks the server before it reuses a copy.

#### Scenario: A file with an unchanging name

- **WHEN** a browser asks for the app manifest or an icon
- **THEN** the answer says to check with the server before reusing the copy

### Requirement: The app reloads itself when a screen's files are gone

When a file the app needs now, to start or to open a screen, cannot be loaded, for example because a release replaced it, the app SHALL reload itself so that it runs the current release. A file the app only fetches ahead of need SHALL NOT cause a reload, so nothing a fan has typed is lost for a screen they did not open. The app SHALL NOT reload again within 1 minute of such a reload, and SHALL NOT reload while the device is offline.

#### Scenario: A screen's file was replaced by a release

- **WHEN** a fan opens a screen in an app loaded before a release, and the release removed that screen's file
- **THEN** the app reloads and runs the current release

#### Scenario: A file fetched ahead is missing

- **WHEN** the app fetches the file of a screen the fan has not opened, and the file is gone
- **THEN** the app does not reload

#### Scenario: The file still cannot be loaded after the reload

- **WHEN** the file fails to load again within 1 minute of that reload
- **THEN** the app does not reload again, and the screen already shown stays

#### Scenario: A file fails to load while offline

- **WHEN** a screen's file cannot be loaded because the device is offline
- **THEN** the app does not reload

### Requirement: An admin is alerted when the app cannot be reached or its certificate nears expiry

An admin SHALL be alerted in the alert chat when the app's top page fails external checks, and when the certificate of the app's address expires in fewer than 14 days.

#### Scenario: Top page unreachable

- **WHEN** the app's top page fails external checks from 2 or more regions for 5 minutes
- **THEN** an admin is alerted

#### Scenario: Certificate close to expiry

- **WHEN** the certificate served for the app's address expires in fewer than 14 days
- **THEN** an admin is alerted
