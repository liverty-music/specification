## MODIFIED Requirements

### Requirement: Analytics events carry no query string of the app's own addresses

Before any usage analytics event leaves the device, the fan app SHALL remove the query string and the fragment from every address that points at the app's own origin, including the current address, the first address of the visit and the address the fan came from inside the app. Addresses of other sites SHALL be sent as they are. This SHALL apply to every event, signed in or not, and SHALL NOT change which events are sent or when. Exception: "An error report keeps the timetable's query keys".

#### Scenario: Event on a referral link
- **WHEN** a fan opens `/concerts/<id>?ref=member-a` with analytics on and the page sends an analytics event
- **THEN** the event's current address is `/concerts/<id>` on the app's origin, without `?ref=member-a`

#### Scenario: First address of the visit
- **WHEN** the fan's visit started on `/concerts/<id>?ref=member-a` and a later page sends an analytics event
- **THEN** no address in the event contains `ref=member-a`

#### Scenario: Another site's address
- **WHEN** a fan arrives from `https://x.com/some/post?s=20` and the page sends an analytics event
- **THEN** the address the fan came from is sent as `https://x.com/some/post?s=20`

#### Scenario: Analytics off
- **WHEN** the fan has turned analytics off in Settings
- **THEN** no analytics event is sent, except an error report under the rules of `components/infrastructure/fan/web/global/error-report` and the report of a failed start under the rules of `components/infrastructure/fan/web/global/app-shell`

#### Scenario: Report of a failed start keeps no query
- **WHEN** a fan with analytics on opens `/timetable?artists=a1,a2&from=welcome` and the app fails to start (`components/infrastructure/fan/web/global/app-shell`)
- **THEN** the report's current address is `/timetable` on the app's origin

#### Scenario: Other events keep the timetable filter out
- **WHEN** the fan is on `/timetable?artists=a1` and the page sends an analytics event that is not an error report
- **THEN** the event's current address is `/timetable`, without `?artists=a1`

### Requirement: An error report keeps the timetable's query keys

In an error report (`components/infrastructure/fan/web/global/error-report`) sent with analytics on, the current address SHALL keep the query keys `artists`, `journey` and `from` with their values, because the timetable they configure cannot be reproduced without them. Every other key and the fragment SHALL be removed from it, and the report's other addresses SHALL be stripped as for every other event.

#### Scenario: Error report on a filtered timetable
- **WHEN** an error is reported while a fan with analytics on is on `/timetable?artists=a1,a2&journey=tour&from=welcome&utm_source=x#top`
- **THEN** the error report's current address is `/timetable?artists=a1,a2&journey=tour&from=welcome` on the app's origin

### Requirement: Analytics does not delay Discovery's first artist name
When the app is opened on Discovery, the analytics SDK and the session recorder SHALL start loading only once the first artist name is drawn, the fan moves to another screen, Discovery is refused or fails to open, the app sends an error report (`components/infrastructure/fan/web/global/error-report`), or 10 s pass.

#### Scenario: A fan opens Discovery
- **WHEN** a fan opens the app on Discovery and no artist name is drawn yet
- **THEN** the analytics SDK is not requested
- **AND** it is requested once the first artist name is drawn

#### Scenario: An error before the first artist name
- **WHEN** the app sends an error report on Discovery before an artist name is drawn
- **THEN** the analytics SDK is requested

#### Scenario: Discovery draws no artist name
- **WHEN** 10 s pass on Discovery without an artist name
- **THEN** the analytics SDK is requested

#### Scenario: The fan leaves Discovery early
- **WHEN** the fan moves to another screen before an artist name is drawn
- **THEN** the analytics SDK is requested

#### Scenario: Discovery is not shown
- **WHEN** Discovery is refused or fails to open, so no screen is shown
- **THEN** the analytics SDK is requested

### Requirement: Analytics does not delay the first screen
When the app is opened on a screen other than Discovery, the analytics SDK and the session recorder SHALL start loading only once that screen, or the one it leads to, is shown, it is refused or fails to open, the app sends an error report (`components/infrastructure/fan/web/global/error-report`), or 10 s pass.

#### Scenario: A fan opens another screen
- **WHEN** a fan opens the app on Settings and the screen is not shown yet
- **THEN** the analytics SDK is not requested
- **AND** it is requested once the screen is shown

#### Scenario: No screen is shown
- **WHEN** the opened screen is refused or fails to open, so no screen is shown
- **THEN** the analytics SDK is requested

#### Scenario: The opened screen leads to another
- **WHEN** a signed-in fan opens the app at its root address, which leads to Timetable
- **THEN** the analytics SDK is not requested before Timetable is shown

#### Scenario: The screen takes long
- **WHEN** 10 s pass and the opened screen is not shown
- **THEN** the analytics SDK is requested

## ADDED Requirements

### Requirement: A failed account load is reported once per session

The first time in a session that a signed-in fan's User cannot be loaded, the app SHALL send the analytics event `account.load_failed` with the kind of the failure (unavailable, already exists, failed precondition or other) and whether it happened at a sign-in or at a start. It SHALL hold no message of the server.

#### Scenario: Three failed tries

- **WHEN** the User cannot be loaded and the fan tries again twice without success
- **THEN** one event is sent
