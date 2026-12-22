## ADDED Requirements

### Requirement: The demo's guide points to a concert card

5 seconds after the demo timetable becomes interactive, Welcome SHALL show its guide on the first concert card of the demo timetable with the line 「カードをタップして、チケットや会場をチェック」 (the English locale SHALL show an equivalent line), unless the visitor has already tapped a card. The guide SHALL use the tutorial screen (global/guide-moment "Every guide is a tutorial screen that never blocks"). It SHALL wait up to 5 more seconds for a card that is not yet visible, and SHALL NOT be shown when none becomes visible. A tap on the card SHALL open that concert's detail, as without the guide, and close the guide; a tap on the dimmed area, Escape and leaving Welcome SHALL close it too. It SHALL never change the onboarding state, and SHALL NOT be remembered: it can appear again on a later visit.

#### Scenario: The demo's guide appears after 5 seconds
- **WHEN** the demo timetable has been interactive for 5 seconds and the visitor has not tapped a concert card
- **THEN** the screen is dimmed except the first concert card, and the line is shown on the tutorial screen

#### Scenario: A card tap before 5 seconds cancels the guide
- **WHEN** the visitor taps a concert card before the 5 seconds pass
- **THEN** the guide does not appear on that visit to the demo

#### Scenario: Target tap performs the target's own action
- **WHEN** the visitor taps the card the guide lights
- **THEN** the concert sheet for that card opens and the guide closes

#### Scenario: The demo's guide closes on a tap or on leaving
- **WHEN** the visitor taps the dimmed area, or leaves Welcome, while the guide is shown
- **THEN** the guide closes and nothing of it remains, and onboarding state is unchanged

### Requirement: A friend from a shared tier list reads what they can make

When Welcome is opened at an address whose campaign values name a shared tier list (`utm_source=share` and `utm_campaign=tier`), Welcome SHALL show, next to the primary CTA, the line 「あなただけの遠征 Tier 表を作ろう！」 (EN "Make your own tier list of how far you'd go!"). At any other address, a shared Timetable image's (`utm_campaign=timetable`) included, no such line SHALL be shown: the demo timetable keeps the room.

#### Scenario: From a tier list on X
- **WHEN** a visitor opens Welcome from an address with `utm_source=share` and `utm_campaign=tier`
- **THEN** the line 「あなただけの遠征 Tier 表を作ろう！」 is shown next to [Get Started]

#### Scenario: From a Timetable share
- **WHEN** a visitor opens Welcome from an address with `utm_source=share` and `utm_campaign=timetable`
- **THEN** no line about what the visitor can make is shown

#### Scenario: Any other visitor
- **WHEN** a visitor opens Welcome with no campaign values
- **THEN** no line about what the visitor can make is shown

## MODIFIED Requirements

### Requirement: The screen's address

The welcome page SHALL be served at `/welcome`, and `/` SHALL lead to it for every guest, whether or not onboarding is complete and whatever the guest follows. No guest SHALL be sent from `/` on to the Timetable.

#### Scenario: The page's address
- **WHEN** a guest opens `/`
- **THEN** the app shows the welcome page at `/welcome`

#### Scenario: Returning guest opens the app

- **WHEN** a guest whose onboarding is complete and who follows at least one artist opens `/`
- **THEN** the app shows the welcome page, and the guest's data is kept

#### Scenario: Guest in onboarding opens Welcome

- **WHEN** a guest still in onboarding opens `/`, whether or not they follow an artist
- **THEN** the app shows the welcome page

#### Scenario: Guest with no follows opens Welcome

- **WHEN** a guest whose onboarding is complete but who follows no artist opens `/`
- **THEN** the app shows the welcome page

### Requirement: Landing Page Value Pillars Scope

The landing page SHALL communicate only the product capabilities that currently exist: concert-information auto-collection, ticket and goods information, new-concert push notifications and, to a visitor from a shared tier list, the tier list a fan can make. The landing page SHALL NOT advertise capabilities that are not currently offered, and SHALL NOT present device-frame chrome, usage statistics, social-proof material, or a promotional name marquee as value signals.

#### Scenario: Only existing capabilities are advertised

- **WHEN** the landing page renders its demo and value content
- **THEN** the system SHALL present only concert-information auto-collection, ticket and goods information, and new-concert push notifications, and the line of "A friend from a shared tier list reads what they can make" where that requirement shows it
- **AND** the system SHALL NOT present any capability that is not currently offered
- **AND** the system SHALL NOT present usage statistics, social-proof material, or a promotional name marquee as value signals

## REMOVED Requirements

### Requirement: Returning Guest Redirect

**Reason**: Welcome is shown to every guest ("The screen's address"); a person who installed the app is expected to have an account.
**Migration**: None. A signed-in fan is still sent on to the Timetable ("Authenticated User Redirect").

### Requirement: Guest-Friendly Welcome Copy

**Reason**: The line 「アカウント不要・30秒で体験」 squeezed the demo timetable's area, and the owner decided on 2026-12-18 that Welcome does not carry it.
**Migration**: None. The Welcome page shows no line about the account.
