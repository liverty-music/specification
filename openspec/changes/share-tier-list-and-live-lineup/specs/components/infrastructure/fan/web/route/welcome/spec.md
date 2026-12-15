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

### Requirement: A friend from a shared image reads what they can make

When Welcome is opened at an address whose campaign values name a share (`utm_source=share`), Welcome SHALL show, next to the primary CTA, a line about what the friend can make: for `utm_campaign=tier`, 「あなただけの遠征 Tier 表を作ろう！」 (EN "Make your own tier list of how far you'd go!"); for `utm_campaign=timetable`, 「あなただけのタイムテーブルを作ろう！」 (EN "Make your very own timetable!"). At any other address no such line SHALL be shown.

#### Scenario: From a tier list on X
- **WHEN** a visitor opens Welcome from an address with `utm_source=share` and `utm_campaign=tier`
- **THEN** the line 「あなただけの遠征 Tier 表を作ろう！」 is shown next to [Get Started]

#### Scenario: From a Timetable share
- **WHEN** a visitor opens Welcome from an address with `utm_source=share` and `utm_campaign=timetable`
- **THEN** the line 「あなただけのタイムテーブルを作ろう！」 is shown next to [Get Started]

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

### Requirement: Live Timetable Preview on Welcome Page

The system SHALL display an interactive, read-only timetable preview on the Welcome page using live concert data from a curated popular-artist fallback list. The preview SHALL show only concerts on or after today's date in Japan: ListByArtists returns past concerts as well, and a sample dated in the past tells a visitor the service is stale.

#### Scenario: Preview loads with live data via ListWithProximity RPC

- **WHEN** the Welcome page renders
- **THEN** the system SHALL call `ConcertService.ListByArtists` with the curated artist UUIDs and a fixed home location of Tokyo (JP, JP-13)
- **AND** the system SHALL render the response using the `<timetable-grid>` custom element in readonly mode
- **AND** concerts SHALL be correctly classified into home/nearby/away lanes by the backend's proximity calculation

#### Scenario: No past concert in the preview

- **WHEN** the Welcome page renders on 2026-12-14 and a curated artist has concerts on 2026-07-14 and 2027-02-17
- **THEN** the preview shows the concert on 2027-02-17 and not the one on 2026-07-14

#### Scenario: Fallback when artist has no concerts

- **WHEN** a curated artist has no upcoming concerts in the database
- **THEN** that artist SHALL be excluded from the preview data
- **AND** the system SHALL continue fetching from the remaining list until at least 5 artists with concerts are found

#### Scenario: Preview is read-only

- **WHEN** the user interacts with concert cards in the preview
- **THEN** tapping a card SHALL NOT navigate or open a detail sheet
- **AND** the preview SHALL serve as a visual demonstration only

#### Scenario: Two-screen scroll-snap layout with hero-only Screen 1 and preview-with-CTA Screen 2

- **WHEN** the Welcome page renders with preview data
- **THEN** the page SHALL use a two-screen scroll-snap layout composed of:
  - **Screen 1 (hero)**: brand, headline, subtitle, language selector, and a single `[See how it works ↓]` scroll-affordance button — with no `[Get Started]` or `[Log In]` buttons present
  - **Screen 2 (preview + CTA)**: a contextual label, the `<timetable-grid>` preview (capped at approximately 30 concerts), a fade-out gradient mask at the bottom, and the `[Get Started]` + `[Log In]` CTAs
- **AND** Screen 1 SHALL be sized so that the top edge of Screen 2 is faintly visible above the fold of the initial viewport (Screen 1 occupying approximately 95% of the small viewport height, revealing approximately 5% of Screen 2 as a peek)
- **AND** the scroll container SHALL use `scroll-snap-type: y proximity` so the viewport snaps only when the user's scroll position is near a snap point, allowing mid-scroll reading of the peek
- **AND** the user SHALL be able to scroll between screens via natural scroll gestures, with the proximity-snap providing soft alignment at the two snap points
- **AND** the system SHALL NOT render a floating arrow or icon-only scroll-hint element at any position

#### Scenario: Guest-friendly copy shown alongside preview

- **WHEN** the Welcome page renders
- **THEN** the page SHALL display the text "アカウント不要でお試しいただけます" near the CTA buttons on Screen 2

#### Scenario: Artist list is environment-configurable

- **WHEN** the application is built for a given environment
- **THEN** the curated artist UUID list SHALL be sourced from the `VITE_PREVIEW_ARTIST_IDS` environment variable (comma-separated UUIDs)
- **AND** the corresponding artist display names SHALL be sourced from the `VITE_PREVIEW_ARTIST_NAMES` environment variable (comma-separated, same order as IDs)
- **AND** all IDs in the list SHALL be valid UUIDs accepted by `ConcertService.ListByArtists`


### Requirement: Landing Page Value Pillars Scope

The landing page SHALL communicate only the product capabilities that currently exist: concert-information auto-collection, ticket and goods information, new-concert push notifications and, to a visitor from a shared image, the images a fan can make. The landing page SHALL NOT advertise capabilities that are not currently offered, and SHALL NOT present device-frame chrome, usage statistics, social-proof material, or a promotional name marquee as value signals.

#### Scenario: Only existing capabilities are advertised

- **WHEN** the landing page renders its demo and value content
- **THEN** the system SHALL present only concert-information auto-collection, ticket and goods information, and new-concert push notifications, and the line of "A friend from a shared image reads what they can make" where that requirement shows it
- **AND** the system SHALL NOT present any capability that is not currently offered
- **AND** the system SHALL NOT present usage statistics, social-proof material, or a promotional name marquee as value signals

## REMOVED Requirements

### Requirement: Returning Guest Redirect

**Reason**: Welcome is shown to every guest ("The screen's address"); a person who installed the app is expected to have an account.
**Migration**: None. A signed-in fan is still sent on to the Timetable ("Authenticated User Redirect").
