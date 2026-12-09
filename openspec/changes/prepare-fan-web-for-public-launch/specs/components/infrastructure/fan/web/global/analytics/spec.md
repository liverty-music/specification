# Spec Delta

## MODIFIED Requirements

### Requirement: Campaign values travel as their own properties

When the address a fan arrived on carries any of the campaign keys `utm_source`, `utm_medium`, `utm_campaign`, `utm_content` and `utm_term`, or any of the ad click keys `gclid`, `gbraid`, `wbraid` and `twclid`, every analytics event of that visit SHALL carry each present key and its value as its own property, and the fan's first such values SHALL be kept as the fan's first campaign, also across the round trip through hosted login during sign-up and sign-in. Addresses in the event still follow the query-string rule of this surface, and a referral code (`ref`) SHALL never be sent as a property.

#### Scenario: Campaign link with a referral code
- **WHEN** a fan opens `/welcome?utm_source=x&utm_campaign=launch&ref=member-a`
- **THEN** each event of the visit carries `utm_source` = `x` and `utm_campaign` = `launch`, its current address is `/welcome`, and no address or property contains `member-a`

#### Scenario: Ad click
- **WHEN** a fan opens `/welcome?gclid=abc123` from an ad
- **THEN** each event of the visit carries `gclid` = `abc123`, and its current address is `/welcome`

#### Scenario: First campaign survives sign-up
- **WHEN** a fan opens `/welcome?utm_source=x&utm_campaign=launch`, follows artists as a guest and signs up through hosted login
- **THEN** the signed-up fan's first campaign is `utm_source` = `x` and `utm_campaign` = `launch`, and no event names the hosted login's address as where the fan came from

#### Scenario: No campaign keys
- **WHEN** a fan opens `/discovery` with no query string
- **THEN** the events carry no campaign property

## ADDED Requirements

### Requirement: Every sign-up and sign-in is tied to the visitor

When a sign-up or sign-in completes, the app SHALL tie the visitor's earlier events on the device to the fan's account before it sends any event as that fan, so that every completed sign-up is followed by events of the same person. A sign-up recorded by the backend SHALL always have a matching identified person in usage analytics.

#### Scenario: Sign-up from a guest visit
- **WHEN** a guest who sent events as a guest signs up
- **THEN** the guest's earlier events and the fan's later events belong to one person, identified by the fan's account

### Requirement: Sign-in and sign-up results are recorded

When the sign-in callback finishes, the app SHALL send one usage analytics event stating whether it was a sign-up or a sign-in, whether it succeeded, and, when it failed, which kind of failure the screen showed. The event SHALL carry the source the sign-in was started from.

#### Scenario: Successful sign-up
- **WHEN** a guest started sign-up from Welcome and the callback completes it
- **THEN** one auth result event with flow sign-up, success and source welcome is sent

#### Scenario: Failed sign-in
- **WHEN** the callback shows its failure screen for a sign-in
- **THEN** one auth result event with flow sign-in, failure and the failure kind is sent

### Requirement: Follows record where they came from

Every follow the fan makes, as a guest or signed in, SHALL send one usage analytics event naming the screen it was made on (Discovery, Concert page, My Artists or another screen) and whether the fan is a guest.

#### Scenario: Follow from a Concert page
- **WHEN** a guest follows a performer on a Concert page
- **THEN** one follow event with the source Concert page and guest true is sent

### Requirement: Reaching the follow limit and choosing a plan are recorded

The app SHALL send one usage analytics event each time the follow limit sheet opens, with the fan's current tier and the screen it opened on, and one each time the fan chooses a tier on the Plan screen or in the follow limit sheet, with the tier chosen and the tier the fan had.

#### Scenario: Limit reached on Discovery
- **WHEN** a fan on LIVE HOUSE taps an artist on Discovery while following 30 artists
- **THEN** one follow-limit event with tier LIVE HOUSE and source Discovery is sent

### Requirement: Account deletion is recorded

When the fan's account deletion succeeds, the app SHALL send one usage analytics event before it clears the device's analytics identity.

#### Scenario: Account deleted
- **WHEN** a fan deletes their account
- **THEN** one account-deleted event is sent as that fan, and later events on the device belong to a new anonymous visitor
