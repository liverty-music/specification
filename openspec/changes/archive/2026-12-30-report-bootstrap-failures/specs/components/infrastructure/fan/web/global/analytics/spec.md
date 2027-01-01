# Spec Delta

## MODIFIED Requirements

### Requirement: Analytics events carry no query string of the app's own addresses

Before any usage analytics event leaves the device, the fan app SHALL remove the query string and the fragment from every address in the event that points at the app's own origin, including the current address, the first address of the visit and the address the fan came from inside the app. Addresses of other sites SHALL be sent as they are. This SHALL apply to every event the app sends, whether or not the fan is signed in, and SHALL NOT change which events are sent or when.

An error report (`components/infrastructure/fan/web/global/error-banner`) sent with analytics on is the one exception, for its current address only. There the query keys `artists`, `journey` and `from` SHALL be kept with their values, because the timetable they configure cannot be reproduced without them. Every other key and the fragment SHALL be removed. The value of `ref` SHALL never be sent; the error report SHALL state only whether the current address had a `ref` key. The first address of the visit and the address the fan came from SHALL be stripped as for every other event.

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
- **THEN** no analytics event is sent, except an error report under the rules of `components/infrastructure/fan/web/global/error-banner`

#### Scenario: Error report on a filtered timetable
- **WHEN** an error is reported while a fan with analytics on is on `/timetable?artists=a1,a2&journey=tour&from=welcome&utm_source=x#top`
- **THEN** the error report's current address is `/timetable?artists=a1,a2&journey=tour&from=welcome` on the app's origin

#### Scenario: Report of a failed start keeps no query
- **WHEN** a fan with analytics on opens `/timetable?artists=a1,a2&from=welcome` and the app fails to start (`components/infrastructure/fan/web/global/app-shell`)
- **THEN** the report's current address is `/timetable` on the app's origin

#### Scenario: Error report on a referral link
- **WHEN** an error is reported while the fan is on `/concerts/<id>?ref=member-a`
- **THEN** the error report's current address is `/concerts/<id>`, no address in the report contains `member-a`, and the report states that a `ref` key was present

#### Scenario: Other events keep the timetable filter out
- **WHEN** the fan is on `/timetable?artists=a1` and the page sends an analytics event that is not an error report
- **THEN** the event's current address is `/timetable`, without `?artists=a1`
