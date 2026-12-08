## ADDED Requirements

### Requirement: Analytics does not delay Discovery's first artist name
When the app is opened on Discovery, the analytics SDK and the session recorder SHALL start loading only once the first artist name is drawn, the fan moves to another screen, the app sends an error report (`components/infrastructure/fan/web/global/error-banner`), or 10 s pass. The first 100 events the app itself captures before the SDK is ready SHALL be kept and sent once it is, and later ones dropped; signing out discards the kept ones. The screen the fan is on when the SDK becomes ready gets its page view then, once; a screen the fan left before that gets none. A visit that ends before then sends nothing, except that a start of sign-up or sign-in is kept on the device and sent when the SDK next loads (`stories/sign-up-or-sign-in`).

#### Scenario: A fan opens Discovery
- **WHEN** a fan opens the app on Discovery and no artist name is drawn yet
- **THEN** the analytics SDK is not requested
- **AND** it is requested once the first artist name is drawn

#### Scenario: An error before the first artist name
- **WHEN** the app sends an error report on Discovery before an artist name is drawn
- **THEN** the analytics SDK is requested

#### Scenario: An event before the SDK is ready
- **WHEN** the app captures an event before the SDK is ready
- **THEN** the event is sent once the SDK is ready

#### Scenario: A visit ends before the SDK is ready
- **WHEN** the app captures an event and the fan closes the app before the SDK is ready
- **THEN** the event is not sent

#### Scenario: More than 100 events before the SDK is ready
- **WHEN** the app captures 150 events before the SDK is ready
- **THEN** the first 100 are sent once it is

#### Scenario: Signing out before the SDK is ready
- **WHEN** the fan signs out after the app captured an event and before the SDK is ready
- **THEN** the event is not sent

#### Scenario: A fan stays on Discovery
- **WHEN** the SDK becomes ready while the fan is still on Discovery
- **THEN** one page view is sent for Discovery

#### Scenario: A screen left before the SDK is ready
- **WHEN** the fan moves from Discovery to the Timetable before the SDK is ready
- **THEN** one page view is sent, for the Timetable

#### Scenario: Discovery draws no artist name
- **WHEN** 10 s pass on Discovery without an artist name
- **THEN** the analytics SDK is requested

#### Scenario: The fan leaves Discovery early
- **WHEN** the fan moves to another screen before an artist name is drawn
- **THEN** the analytics SDK is requested

## MODIFIED Requirements

### Requirement: Every screen change and every leave is recorded

With analytics on, the fan app SHALL send one page view each time the fan arrives on a screen, including the first screen of a visit and every in-app navigation, and one page leave when the fan leaves the app or closes the tab. Both SHALL follow the query-string rule of this surface. A navigation that stays on the same screen and only changes its query string SHALL NOT send a page view. The one exception is a screen the fan leaves before the SDK is ready (see "Analytics does not delay Discovery's first artist name"): it sends neither.

#### Scenario: In-app navigation
- **WHEN** a fan with analytics on moves from Welcome to Discovery and then to the Timetable
- **THEN** three page views are sent, one per screen, in that order

#### Scenario: Leaving the app
- **WHEN** the fan closes the tab on the Timetable
- **THEN** one page leave is sent for the Timetable

#### Scenario: No page views with analytics off
- **WHEN** the fan has turned analytics off in Settings
- **THEN** no page view and no page leave is sent
