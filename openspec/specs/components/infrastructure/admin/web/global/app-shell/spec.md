# components/infrastructure/admin/web/global/app-shell Specification

## Purpose
What the admin console does around its screens: how it starts and what an admin sees when it cannot.

## Requirements

### Requirement: A failure to start is readable and can be retried

When the admin console fails before it starts, it SHALL replace the page with a static error screen. On it the screen SHALL say in Japanese that the app could not start, offer a button that reloads the page, and show text whose contrast with its background is at least 4.5:1, in the app's own colors.

#### Scenario: Configuration cannot be loaded
- **WHEN** the admin console's `/config.json` cannot be loaded
- **THEN** the screen says アプリを起動できませんでした in readable text and offers a button that reloads the page

### Requirement: A script needed to start that cannot be loaded is a failure to start

A script the admin console needs to start that cannot be loaded SHALL be a failure to start (see "A failure to start is readable and can be retried"); while the device is online the admin console SHALL first reload itself, at most once in 1 minute, and show the error screen only when the script still cannot be loaded. When the script that reports this cannot be loaded either, the page is left to the browser's own reload.

#### Scenario: A script needed to start keeps failing
- **WHEN** a script the admin console needs to start cannot be loaded, and again after one reload
- **THEN** the screen says アプリを起動できませんでした and offers a button that reloads the page
- **AND** the admin console does not reload by itself again

### Requirement: Every screen comes with the script the admin console starts with

The admin console SHALL show each of its screens without loading a further script: the script it starts with, the one its page names, holds the screen it is opened on and every screen opened afterwards.

#### Scenario: No other script can be loaded
- **WHEN** the script the admin console starts with is loaded and the server has no other script of the admin console
- **THEN** the screen the address names is shown
- **AND** no error screen appears and the admin console does not reload by itself

#### Scenario: A release replaces the files while the console is open
- **WHEN** a release removes the previous release's files while the admin console is open, and the admin opens another screen
- **THEN** that screen is shown, without a reload

### Requirement: Every list is read as a list
Every list on every screen of the admin console SHALL be exposed to a screen reader as a list with its items in each supported browser, whether or not the list shows bullets or numbers.

#### Scenario: A list that shows no bullets
- **WHEN** an admin reaches a list of the admin console that shows no bullets or numbers, such as the Organizers list, with a screen reader
- **THEN** it is announced as a list, in Safari too

### Requirement: A script that throws is a failure to start
When the script the admin console starts with is loaded but throws while it runs, or the browser cannot parse it, the admin console SHALL show the static error screen of "A failure to start is readable and can be retried". It SHALL NOT reload itself for it, because the same script would throw again.

#### Scenario: The script throws
- **WHEN** the script the admin console starts with is loaded and throws before the admin console starts
- **THEN** the screen says アプリを起動できませんでした and offers a button that reloads the page
- **AND** the admin console does not reload by itself
