# components/infrastructure/fan/web/global/page-delivery Specification

## Purpose
How the fan web app's pages and built files reach the browser: where a page's Content Security Policy is declared, how scripts and styles are compressed, how large the start-up JavaScript and stylesheets may be, which files the app needs to start, and when the running app reloads for a file it cannot load. It also holds how the web servers of the fan, admin, organizer and reception apps behave: they answer for the built files of every release, keep a connection and finish their requests behind the load balancer, and are stopped when unhealthy. It holds when a release may roll out, too.

## Requirements

### Requirement: Pages send their Content Security Policy as a response header
Every page of the app SHALL send its Content Security Policy as a response header and SHALL NOT declare it in a `<meta>` element.

#### Scenario: A page is opened
- **WHEN** a browser requests a page of the app
- **THEN** the response carries the `Content-Security-Policy` header
- **AND** the document declares no policy of its own

### Requirement: Scripts and styles are served compressed
The app's built scripts and styles SHALL be served compressed with brotli to a browser that accepts it.

#### Scenario: A browser that accepts brotli asks for a script
- **WHEN** a browser that accepts brotli requests one of the app's built scripts
- **THEN** the response is brotli-encoded

### Requirement: Start-up code stays within its size budget
The JavaScript the app loads before its first screen SHALL be at most 360 kB when compressed with brotli.

#### Scenario: The start-up code of a build
- **WHEN** the start-up JavaScript of a production build is compressed with brotli
- **THEN** it is at most 360 kB

### Requirement: The first screen leaves out what it does not use
The JavaScript loaded before the first screen SHALL NOT include the OpenTelemetry SDK, the web-vitals library, the QR code encoder or the descriptor of `buf/validate/validate.proto`. The app SHALL load the first two beside the bootstrap, after it has started, and the encoder when the first entry code opens. Each SHALL be a chunk of its own, loaded only by a dynamic import. A request sent before the SDK has started carries no `traceparent` header and records no span; that SHALL NOT fail it.

#### Scenario: The first screen leaves out what it does not use
- **WHEN** a production build is checked after the build
- **THEN** the OpenTelemetry SDK, web-vitals and the QR code encoder each have a chunk of their own
- **AND** none of the three is in the start-up JavaScript

#### Scenario: The validate descriptor is not in the start-up code
- **WHEN** a production build is checked after the build
- **THEN** the start-up JavaScript does not contain the descriptor of `buf/validate/validate.proto`, which only the request validator reads
- **AND** the validator, loaded on the first RPC, still rejects a request that breaks a rule and accepts one that does not

#### Scenario: The encoder works without a connection
- **WHEN** a production build is checked after the build
- **THEN** the service worker precaches the chunks of the OpenTelemetry SDK, web-vitals and the QR code encoder
- **AND** a fan who opens an entry code at a venue with no connection gets the encoder from the device, as the tickets screen requires of the code ("with or without a connection")

#### Scenario: The encoder cannot be loaded
- **WHEN** the fan opens an entry code and the chunk of the QR code encoder cannot be loaded
- **THEN** the screen keeps its "making" text and the app logs the failure
- **AND** the next time the fan opens an entry code, the app tries to load the encoder again

#### Scenario: The entry code is shown once its encoder has loaded
- **WHEN** the fan opens an entry code
- **THEN** the screen shows its "making" text until the QR code encoder has loaded and a code has been signed
- **AND** it then shows the QR code

### Requirement: A backend service's code is loaded at its first call
The JavaScript loaded before the first screen SHALL NOT include the generated code of the backend's API, which a slow phone takes long to run and a screen can paint without. The app SHALL load the RPC client of a service, and the generated code with it, at the client's first call. A call whose client cannot be loaded SHALL fail like a request that could not be sent, and the next call SHALL try to load the client again.

#### Scenario: The backend's generated code is not in the start-up code
- **WHEN** a production build is checked after the build
- **THEN** the start-up JavaScript contains no generated descriptor of the backend's API

#### Scenario: A client cannot be loaded
- **WHEN** a screen calls a backend service for the first time and the client's file cannot be loaded
- **THEN** the call fails, and the screen shows what it shows when a request could not be sent
- **AND** the next call to that service tries to load the client again

### Requirement: Start-up stylesheets stay within their size budget

The stylesheets of the app's own build that load before its first screen SHALL together be at most 50 kB when compressed with brotli, so that a first visit on a slow network does not wait for what its first screen does not draw.

#### Scenario: The start-up stylesheets of a build
- **WHEN** the stylesheets a production build holds and loads before its first screen are compressed with brotli
- **THEN** together they are at most 50 kB

### Requirement: The app starts with the files of the opened screen only

To show its first screen the app SHALL need no file that only another screen uses. The other screens' files SHALL be fetched after the first screen is shown, or when the fan opens them; a failure to fetch one ahead SHALL NOT affect the screen shown. When a file of the opened screen cannot be loaded while the app starts and the device is online, the app SHALL reload itself, at most once in 1 minute.

#### Scenario: Another screen's file cannot be loaded
- **WHEN** the fan opens the app on Welcome and the file of Timetable cannot be loaded, or has not arrived
- **THEN** Welcome is shown and works
- **AND** no error page appears

#### Scenario: The opened screen's file cannot be loaded at the start
- **WHEN** the file of the screen the app is opened on cannot be loaded while the app starts, and the device is online
- **THEN** the app reloads itself once
- **AND** shows that screen when the file loads then

### Requirement: The opened screen's files are requested with the page

A page of the fan app SHALL name, for the browser to preload, every script that the screen it is opened on needs besides the entry script and what that imports, so that a first visit requests them without waiting for the entry script to run. These include the RPC clients the screen calls while it opens for a guest, but not those only a signed-in fan's visit adds. It SHALL name no script that only another screen needs. The page at the root address (`/`) names those of Welcome for every visitor.

#### Scenario: The opened screen's files are requested with the page
- **WHEN** a browser requests the page of any screen of the fan app
- **THEN** the page preloads that screen's module, the RPC clients the screen calls while it opens for a guest, and the scripts those import
- **AND** it preloads no other screen's module

#### Scenario: The root address
- **WHEN** a browser requests the page at `/`, whether its fan is signed in or not
- **THEN** the page preloads Welcome's module and the scripts it imports, and no other screen's module

### Requirement: Idle connections to the web servers outlive the load balancer's

The load balancer keeps an idle connection to a web server for 600 seconds and may send the next request on it at any moment until then. The web server of each app (fan, admin, organizer and reception) SHALL keep an idle connection for more than 600 seconds, so that a page or a file never fails with a gateway error (502 or 503) because the server closed the connection first.

#### Scenario: Page opened after a quiet period

- **WHEN** the load balancer asks a web server of any of the four apps for a page on a connection that has been idle for 600 seconds
- **THEN** the connection is still open and the page is served

### Requirement: A stopping web server finishes its requests

When an instance of the web server of an app (fan, admin, organizer or reception) stops, the load balancer SHALL let the requests it has already sent there finish for up to 30 seconds, and the instance SHALL keep running for at least that long.

#### Scenario: Release while a page loads

- **WHEN** a release replaces a web server's instance while it sends a page or a file
- **THEN** the browser receives the whole page or file

### Requirement: An unhealthy web server is stopped within 15 seconds

When an instance of the web server of an app (fan, admin, organizer or reception) fails its health check, it SHALL be stopped within 15 seconds and started again. The wait that lets a stopping instance finish its requests during a release SHALL NOT delay this.

#### Scenario: Web server that stopped answering

- **WHEN** an instance of a web server fails its health check
- **THEN** it is stopped within 15 seconds and started again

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

### Requirement: A new version replaces each fan web server once

When the version that the fan app's web servers run changes, each server SHALL be replaced once, by one that starts with the new version and with the `/config.json` that states it. No server SHALL start with the version of one release and the configuration of another. This applies to the production address when a release is published or a held release is promoted, and to the preview address when a release is published or held.

#### Scenario: A release reaches the production address
- **WHEN** a release is published, or a held release is promoted
- **THEN** each web server of the production address, and the one of the preview address if it ran another version, is replaced once, and every server started for it has the release's version and the `/config.json` that states it

#### Scenario: A held release reaches the preview address
- **WHEN** a release is held
- **THEN** the web server of the preview address is replaced once, by one that has the held version and the `/config.json` that states it, and no server of the production address is replaced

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

### Requirement: Text files are compressed before they are served

The web servers of the fan, admin, organizer and reception apps SHALL send every text file of a build, its pages and `/config.json` apart, from a copy the build has already compressed with brotli, to a browser that accepts it. This includes files outside `/assets/`, such as the service worker. A page and `/config.json`, which each environment replaces, SHALL be compressed when they are requested, unless the response is under 512 bytes.

#### Scenario: The service worker is requested

- **WHEN** a browser that accepts brotli requests `/sw.js`
- **THEN** the response is the build's brotli copy, and its decompressed content equals the build's `sw.js`

#### Scenario: The configuration of the environment

- **WHEN** an environment has replaced `/config.json` and a browser that accepts brotli requests it
- **THEN** the response holds the environment's configuration, not the build's

### Requirement: Production serves 17 first visits a second

A first visit asks the fan app's web server for the page and for the files whose names stay the same across releases; the edge cache answers the rest. Production SHALL serve 17 first visits a second, the rate of 10,000 guests in 10 minutes, with fewer than 1% of the requests failing and 95% answered within 500 milliseconds.

#### Scenario: First visits at the launch rate

- **WHEN** 17 first visits a second reach the fan app's public address for 10 minutes
- **THEN** fewer than 1% of the requests fail and 95% are answered within 500 milliseconds
