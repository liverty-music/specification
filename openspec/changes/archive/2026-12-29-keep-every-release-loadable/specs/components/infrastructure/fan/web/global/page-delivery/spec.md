# Spec Delta

## ADDED Requirements

### Requirement: Web servers answer for the built files of every release

A built file is a file under `/assets/`, whose name changes with its content. The web server of each app (fan, admin, organizer and reception) SHALL answer a request for a built file of any release published to production, whichever release the server itself runs, so that a page works when servers of two releases answer side by side and after its own release was replaced. A built file SHALL be cacheable for a year. A name that no release built SHALL be answered with 404, which nothing caches.

#### Scenario: App opened while a release rolls out
- **WHEN** a fan opens the app while servers of the previous and of the new release both answer
- **THEN** the opened screen is shown, without a reload and without an error page

#### Scenario: Built file of another release
- **WHEN** a page asks a web server of any of the four apps for a built file that only another release has
- **THEN** the server answers with that file, as a file of the same type, cacheable for a year

#### Scenario: Page opened before a release
- **WHEN** a release replaced the one a page was opened with, and the fan opens another screen in that page
- **THEN** the screen is shown without a reload

#### Scenario: File that no release built
- **WHEN** a browser asks for a name under `/assets/` that no release built
- **THEN** the answer is 404 and is not cached

### Requirement: A release rolls out only once its built files are available

A release SHALL replace no web server in production before the built files of all its apps can be loaded from outside the servers that ship them. When one of them cannot, the release SHALL stop and the current release SHALL keep serving.

#### Scenario: All files are available
- **WHEN** a release is published and every built file of its four apps can be loaded
- **THEN** the release rolls out

#### Scenario: A file is not available
- **WHEN** a release is published and one of its built files cannot be loaded, or is served as another type
- **THEN** the release does not roll out and names the file

#### Scenario: A name already holds other content
- **WHEN** a release is published and one of its built files has the name of a file published before, with other content
- **THEN** the release does not roll out and names the file

### Requirement: The running app reloads once for a screen it cannot load

When the file of a screen the fan opens in the running app cannot be loaded and the device is online, the app SHALL reload itself, at most once in 1 minute. When it may not reload again, the app SHALL keep the screen that is shown. A file fetched ahead that cannot be loaded SHALL NOT make the app reload.

#### Scenario: The file of the opened screen cannot be loaded
- **WHEN** the fan opens another screen, its file cannot be loaded and the device is online
- **THEN** the app reloads itself once and shows that screen when the file loads then

#### Scenario: The file still cannot be loaded after the reload
- **WHEN** the file of the opened screen cannot be loaded within 1 minute of such a reload
- **THEN** the app does not reload again and keeps the screen that is shown

#### Scenario: A file fetched ahead is missing
- **WHEN** a file of a screen the fan has not opened cannot be loaded
- **THEN** the app does not reload
