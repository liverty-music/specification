# Spec Delta

## ADDED Requirements

### Requirement: The service worker stores the files of its own release only

Every file the service worker stores ahead of use, the page it answers with offline included, SHALL be the one its own release built, also when it is installed while servers of two releases answer side by side.

#### Scenario: Installed while a release rolls out
- **WHEN** the service worker is installed while servers of the previous and of the new release both answer
- **THEN** every script and stylesheet that its offline page names is among the files it stored

#### Scenario: Offline start after such an installation
- **WHEN** a fan whose service worker was installed during a rollout opens the app without a connection, and the browser's own cache is empty
- **THEN** the app starts
