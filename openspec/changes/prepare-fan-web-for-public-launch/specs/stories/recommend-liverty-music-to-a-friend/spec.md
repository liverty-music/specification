# Spec Delta

## Purpose

A fan tells a friend about Liverty Music by sharing the app, an image of their upcoming concerts or a Concert page, and when the friend opens the shared address, the friend's visit, and their sign-up if they sign up, is counted under that kind of share.

## ADDED Requirements

### Requirement: Shared addresses name the share

Every address the fan app hands to a share sheet or copies for sharing SHALL carry `utm_source=share`, `utm_medium=fan` and a `utm_campaign` naming what was shared: `app` for the app itself (Settings 友達に教える), `timetable` for the Timetable image, `concert` for a Concert page. The address SHALL carry no referral code, no fan id and nothing else that identifies the fan who shared it.

#### Scenario: Each share names what was shared
- **WHEN** a fan shares the app from Settings, the Timetable image and a Concert page
- **THEN** the three addresses carry `utm_campaign` `app`, `timetable` and `concert` respectively, each with `utm_source=share` and `utm_medium=fan`, and none carries `ref` or an id of the fan

### Requirement: The friend's visit and sign-up are counted under the share

When a friend opens a shared address, the friend's analytics events of that visit SHALL carry the share's campaign values (global/analytics "Campaign values travel as their own properties"), and when the friend signs up, the sign-up SHALL be recorded with the friend's first campaign values, so the number of visits and sign-ups that came from each kind of share can be counted.

#### Scenario: Friend signs up from a shared concert
- **WHEN** a friend opens a Concert page address shared by a fan, follows the performer as a guest and signs up
- **THEN** the friend's events of that visit carry `utm_source=share` and `utm_campaign=concert`, and the friend's sign-up is recorded with first campaign `utm_campaign=concert`
