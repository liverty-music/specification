## MODIFIED Requirements

### Requirement: Shared addresses name the share

Every address the fan app hands to a share sheet or copies for sharing SHALL carry `utm_source=share`, `utm_medium=fan` and a `utm_campaign` naming what was shared: `app` for the app itself (Settings 友達に教える), `timetable` for the live lineup images of Timetable, `tier` for the tier list image of My Artists, `concert` for a Concert page. The address SHALL carry no referral code, no fan id and nothing else that identifies the fan who shared it.

#### Scenario: Each share names what was shared
- **WHEN** a fan shares the app from Settings, a live lineup image, the tier list image and a Concert page
- **THEN** the four addresses carry `utm_campaign` `app`, `timetable`, `tier` and `concert` respectively, each with `utm_source=share` and `utm_medium=fan`, and none carries `ref` or an id of the fan

## ADDED Requirements

### Requirement: A guest can spread the tier list

A guest SHALL be able to go from Welcome to a shared tier list without an account, and a friend who opens the shared address SHALL be able to do the same.

#### Scenario: From Welcome to a shared tier list
- **WHEN** a new visitor starts from Welcome, follows artists on Discovery, sees their Timetable, opens My Artists from the lit tab, sets one artist to Away and shares the tier list
- **THEN** the share sheet receives the tier list image and the Welcome address with `utm_campaign=tier`, and the visitor is still a guest

#### Scenario: The friend starts
- **WHEN** a friend opens that address and taps [Get Started]
- **THEN** the friend reaches Discovery, and their events carry `utm_campaign=tier`
