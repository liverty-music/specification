## MODIFIED Requirements

### Requirement: An overlay does not move the screen

A snack or a sheet SHALL appear over the screen and take no room in its layout: the page header, the navigation bar and the content stay where they were.

#### Scenario: A snack appears

- **WHEN** a snack appears over a screen
- **THEN** the page header and the navigation bar stay where they were

## ADDED Requirements

### Requirement: An address that matches no screen shows a 404 page

An address that matches no screen SHALL show a page saying 404 that links to the Timetable.

#### Scenario: 404 fallback route

- **WHEN** a fan opens an address that matches no screen
- **THEN** a page saying 404 is displayed, and it links to the Timetable
