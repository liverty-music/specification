# stories/recommend-liverty-music-to-a-friend Specification

## Purpose
A fan who likes the app recommends it to a friend by sharing the app, their live lineup images, their tier list image or a Concert page, and every address they share names what was shared without identifying the fan who shared it.

## Requirements

### Requirement: Shared addresses name the share

Every address the fan app hands to a share sheet or copies for sharing SHALL carry `utm_source=share`, `utm_medium=fan` and a `utm_campaign` naming what was shared: `app` for the app itself (Settings 友達に教える), `timetable` for the live lineup images of Timetable, `tier` for the tier list image of My Artists, `concert` for a Concert page. The address SHALL carry no referral code, no fan id and nothing else that identifies the fan who shared it.

#### Scenario: Each share names what was shared
- **WHEN** a fan shares the app from Settings, a live lineup image, the tier list image and a Concert page
- **THEN** the four addresses carry `utm_campaign` `app`, `timetable`, `tier` and `concert` respectively, each with `utm_source=share` and `utm_medium=fan`, and none carries `ref` or an id of the fan

### Requirement: A guest can spread the tier list

A guest SHALL be able to go from Welcome to a shared tier list without an account, and a friend who opens the shared address SHALL be able to do the same.

#### Scenario: From Welcome to a shared tier list
- **WHEN** a new visitor with no campaign values starts from Welcome, follows artists on Discovery, chooses a home area on the Timetable, opens My Artists, switches to the Tier view, moves one artist to AWAY and taps 「この Tier 表を Share」
- **THEN** the share sheet receives the tier list image and the Welcome address with `utm_campaign=tier`, and the visitor is still a guest

#### Scenario: The friend starts
- **WHEN** a friend opens that address and taps [Get Started]
- **THEN** the friend reaches Discovery, and their events carry `utm_campaign=tier`

### Requirement: A friend from a tier list makes one first

A visitor whose first arrival in the tab carries `utm_source=share` and `utm_campaign=tier` SHALL follow the tier list story while onboarding: Welcome, then Discovery, whose onboarding progress leads with 「次へ」 to My Artists' Tier view, then the tier list's share, on the Tier view. Every other visitor SHALL follow the standard story: Welcome, then Discovery, then the Timetable, and makes a tier list later from My Artists.

#### Scenario: The friend makes a tier list first
- **WHEN** a friend opens the shared address, taps [Get Started], follows 5 artists and taps 「次へ」
- **THEN** My Artists opens on the Tier view with no home-area prompt, and the Tier view's guide moment appears
- **WHEN** the friend moves one artist to AWAY, taps 「この Tier 表を Share」 and completes the share
- **THEN** My Artists stays on the Tier view
- **WHEN** the friend taps the Timetable on the bottom navigation
- **THEN** the Timetable opens, and asks for the home area

#### Scenario: A visitor from an advertisement
- **WHEN** a visitor arrives with `utm_source=x` and `utm_campaign=launch`, taps [Get Started] and follows 5 artists
- **THEN** Discovery's progress becomes 「完成しました！」, which opens the Timetable

### Requirement: The onboarding story is chosen once and forces no navigation

The onboarding story SHALL be chosen from the campaign values of the first arrival, as they survive the move to the device's browser (global/browser-handoff), and SHALL NOT change while the fan is onboarding. Each screen of either story SHALL stay reachable from the bottom navigation, as onboarding forces no navigation (stories/complete-onboarding).

#### Scenario: The friend leaves the share
- **WHEN** a friend on the tier list story closes the device's share sheet without posting
- **THEN** My Artists stays on the Tier view, and the Timetable tab opens the Timetable
