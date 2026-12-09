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

### Requirement: An admin is alerted when the app cannot be reached or its certificate nears expiry

An admin SHALL be alerted in the alert chat when the app's top page fails external checks, and when the certificate of the app's address expires in fewer than 14 days.

#### Scenario: Top page unreachable

- **WHEN** the app's top page fails external checks from 2 or more regions for 5 minutes
- **THEN** an admin is alerted

#### Scenario: Certificate close to expiry

- **WHEN** the certificate served for the app's address expires in fewer than 14 days
- **THEN** an admin is alerted
