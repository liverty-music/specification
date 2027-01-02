# components/infrastructure/fan/web/global/analytics Specification

## Purpose
How the fan app's usage analytics treats the addresses of the app's own pages: analytics events never carry the query string of an app address, so a referral code or any other value in a link stays on the platform.

## Requirements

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
- **THEN** no analytics event is sent, except an error report under the rules of `components/infrastructure/fan/web/global/error-banner` and the report of a failed start under the rules of `components/infrastructure/fan/web/global/app-shell`

#### Scenario: Report of a failed start keeps no query
- **WHEN** a fan with analytics on opens `/timetable?artists=a1,a2&from=welcome` and the app fails to start (`components/infrastructure/fan/web/global/app-shell`)
- **THEN** the report's current address is `/timetable` on the app's origin

#### Scenario: Other events keep the timetable filter out
- **WHEN** the fan is on `/timetable?artists=a1` and the page sends an analytics event that is not an error report
- **THEN** the event's current address is `/timetable`, without `?artists=a1`

### Requirement: An error report keeps the timetable's query keys

In an error report (`components/infrastructure/fan/web/global/error-banner`) sent with analytics on, the current address SHALL keep the query keys `artists`, `journey` and `from` with their values, because the timetable they configure cannot be reproduced without them. Every other key and the fragment SHALL be removed from it, and the report's other addresses SHALL be stripped as for every other event.

#### Scenario: Error report on a filtered timetable
- **WHEN** an error is reported while a fan with analytics on is on `/timetable?artists=a1,a2&journey=tour&from=welcome&utm_source=x#top`
- **THEN** the error report's current address is `/timetable?artists=a1,a2&journey=tour&from=welcome` on the app's origin

### Requirement: An error report never carries the referral code

The value of the query key `ref` SHALL never be sent in an error report; the error report SHALL state only whether the current address had a `ref` key.

#### Scenario: Error report on a referral link
- **WHEN** an error is reported while the fan is on `/concerts/<id>?ref=member-a`
- **THEN** the error report's current address is `/concerts/<id>`, no address in the report contains `member-a`, and the report states that a `ref` key was present

### Requirement: Every screen change and every leave is recorded

With analytics on, the fan app SHALL send one page view each time the fan arrives on a screen, including the first screen of a visit and every in-app navigation, and one page leave when the fan leaves the app or closes the tab. Both SHALL follow the query-string rule of this surface. A navigation that only changes the query string of the same screen SHALL NOT send a page view. A screen the fan leaves before the SDK is ready sends neither (see "The first page view waits for the analytics SDK").

#### Scenario: In-app navigation
- **WHEN** a fan with analytics on moves from Welcome to Discovery and then to the Timetable
- **THEN** three page views are sent, one per screen, in that order

#### Scenario: Leaving the app
- **WHEN** the fan closes the tab on the Timetable
- **THEN** one page leave is sent for the Timetable

#### Scenario: No page views with analytics off
- **WHEN** the fan has turned analytics off in Settings
- **THEN** no page view and no page leave is sent

### Requirement: Campaign values travel as their own properties

When the address a fan arrived on carries any of the campaign keys `utm_source`, `utm_medium`, `utm_campaign`, `utm_content` and `utm_term`, every analytics event of that visit SHALL carry each present key and its value as its own property, and the fan's first such values SHALL be kept as the fan's first campaign. Addresses in the event still follow the query-string rule of this surface, and a referral code (`ref`) SHALL never be sent as a property.

#### Scenario: Campaign link with a referral code
- **WHEN** a fan opens `/welcome?utm_source=x&utm_campaign=launch&ref=member-a`
- **THEN** each event of the visit carries `utm_source` = `x` and `utm_campaign` = `launch`, its current address is `/welcome`, and no address or property contains `member-a`

#### Scenario: No campaign keys
- **WHEN** a fan opens `/discovery` with no query string
- **THEN** the events carry no campaign property

### Requirement: Session recordings hide what the fan types and reads

When both Analytics and Session replay are on in Settings, the fan app SHALL record the session for replay with every text on screen and every input value masked, including password and hidden fields, and SHALL NOT record the checkout, lottery entry, resale entry, identity check and Settings screens at all. With either toggle off, nothing SHALL be recorded. A recording SHALL be linked to the same person as the fan's analytics events.

#### Scenario: Masked text
- **WHEN** a recorded fan opens the Timetable, where artist names and the fan's home area are shown
- **THEN** the recording shows the layout and the fan's taps, and every text in it is masked

#### Scenario: Screen that is never recorded
- **WHEN** a recorded fan opens the checkout
- **THEN** no recording is made while the checkout is shown, and recording resumes on the next screen that is recorded

#### Scenario: Session replay off
- **WHEN** the fan turns Session replay off and keeps Analytics on
- **THEN** recording stops and events are still sent

### Requirement: Events state how the app is running

Every analytics event sent from a page of the fan app SHALL state whether the fan app runs installed on the device (standalone) or in a browser tab, including after the fan turns analytics off and on again or signs out. Events the service worker sends, which run outside any page, do not state it.

#### Scenario: Installed app
- **WHEN** a fan opens the app from the home-screen icon and an event is sent
- **THEN** the event states that the app runs installed

#### Scenario: Analytics turned off and on again
- **WHEN** a fan in a browser tab turns analytics off and then on again in Settings, and an event is sent
- **THEN** the event states that the app runs in a browser tab

### Requirement: Analytics does not delay Discovery's first artist name
When the app is opened on Discovery, the analytics SDK SHALL start loading only once the first artist name is drawn, the fan moves to another screen, Discovery is refused or fails to open, the app sends an error report (`components/infrastructure/fan/web/global/error-banner`), or 10 s pass.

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
When the app is opened on a screen other than Discovery, the analytics SDK SHALL start loading only once that screen, or the one it leads to, is shown, it is refused or fails to open, the app sends an error report (`components/infrastructure/fan/web/global/error-banner`), or 10 s pass.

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

### Requirement: Session recording starts after the fan's first seconds
After each page load, the fan app SHALL load and start the session recorder only once 5 s have passed since the analytics SDK became ready. Starting it keeps the page from answering for up to about half a second on a slow phone, which would otherwise meet the fan's first taps. A recording therefore lacks what happens before; the analytics events of that time are sent. The recorder SHALL write the app's stylesheet into the recording in idle time after its start, not as part of it.

#### Scenario: A fan starts using the app
- **WHEN** a recorded fan opens the app on Welcome and less than 5 s have passed since the analytics SDK became ready
- **THEN** the session recorder is not requested
- **AND** it is requested and recording starts once the 5 s have passed

#### Scenario: The recording shows the app's styles
- **WHEN** the recording has started and the page has been idle
- **THEN** the recording holds the app's stylesheet

### Requirement: Events captured before the analytics SDK is ready are kept
The first 100 events the app itself captures before the analytics SDK is ready SHALL be kept and sent once it is, and later ones dropped; signing out discards the kept ones. Once the SDK is ready, kept events that are still unsent when the fan leaves or hides the app SHALL be sent at that moment. A visit that ends before the SDK is ready sends nothing, except that a start of sign-up or sign-in is kept on the device and sent when the SDK next loads (`stories/sign-up-or-sign-in`).

#### Scenario: An event before the SDK is ready
- **WHEN** the app captures an event before the SDK is ready
- **THEN** the event is sent once the SDK is ready

#### Scenario: A visit ends before the SDK is ready
- **WHEN** the app captures an event and the fan closes the app before the SDK is ready
- **THEN** the event is not sent

#### Scenario: A visit ends while kept events are being sent
- **WHEN** the fan leaves or hides the app after the SDK became ready and before every kept event was sent
- **THEN** the remaining kept events are sent, each once

#### Scenario: More than 100 events before the SDK is ready
- **WHEN** the app captures 150 events before the SDK is ready
- **THEN** the first 100 are sent once it is

#### Scenario: Signing out before the SDK is ready
- **WHEN** the fan signs out after the app captured an event and before the SDK is ready
- **THEN** the event is not sent

### Requirement: The first page view waits for the analytics SDK
The screen the fan is on when the analytics SDK becomes ready SHALL get its page view then, once; a screen the fan left before that gets none.

#### Scenario: A fan stays on Discovery
- **WHEN** the SDK becomes ready while the fan is still on Discovery
- **THEN** one page view is sent for Discovery

#### Scenario: A screen left before the SDK is ready
- **WHEN** the fan moves from Discovery to the Timetable before the SDK is ready
- **THEN** one page view is sent, for the Timetable

### Requirement: Sensitive categories never leave the app

Before an event leaves the app, the app SHALL remove every property whose name says it holds a sensitive category of personal information or a birth date, and SHALL replace a precise age with a coarse range named after the property with `_bucket` added. A name SHALL count by its words (`user_race` and `userAge` do; `images`, `message_count` and `trace_source`, which only contain the letters, do not), and every other property SHALL be sent unchanged.

#### Scenario: A property of a sensitive category
- **WHEN** an event carries `medical_condition` among other properties
- **THEN** the event is sent without it, with the others unchanged

#### Scenario: A precise age
- **WHEN** an event carries `age` 29
- **THEN** the event is sent with `age_bucket` `25_34` and without `age`

#### Scenario: A precise age in a longer name
- **WHEN** an event carries `userAge` 29 and `user_ethnicity`
- **THEN** the event is sent with `userAge_bucket` `25_34`, without `userAge` and without `user_ethnicity`

#### Scenario: A name that only contains the letters of a filtered word
- **WHEN** an event carries `images`, `page_name`, `message_count`, `trace_source` and `reunion_tour`
- **THEN** the event is sent with all of them unchanged

### Requirement: Events state the app's release
Every analytics event sent from a page of the fan app SHALL state the release version of the app that sent it, the same one Settings shows, including after the fan turns analytics off and on again or signs out. An app without a release version (a local build) SHALL leave it out. Events the service worker sends, which run outside any page, do not state it.

#### Scenario: Event of a released app
- **WHEN** a fan uses release v1.214.0 and an event is sent
- **THEN** the event states release v1.214.0

#### Scenario: Release after analytics is turned off and on again
- **WHEN** a fan turns analytics off and then on again in Settings, and an event is sent
- **THEN** the event states the release of the app

#### Scenario: Local build
- **WHEN** the app runs without a release version and an event is sent
- **THEN** the event carries no release version

#### Scenario: First start after a release
- **WHEN** a device loads a page of release v1.215.0 while the service worker of v1.214.0 is still in control, and an event is sent
- **THEN** the event states release v1.215.0
