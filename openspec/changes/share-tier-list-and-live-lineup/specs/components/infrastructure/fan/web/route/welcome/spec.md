## ADDED Requirements

### Requirement: A friend from a shared image reads what they can make

When Welcome is opened at an address whose campaign values name a share (`utm_source=share`), Welcome SHALL show, next to the primary CTA, a line about what the friend can make: for `utm_campaign=tier`, 「あなたも推しの遠征 Tier 表を作ろう」 (EN "Make your own tier list of how far you'd go"); for `utm_campaign=timetable`, 「推しを選ぶと、あなたのタイムテーブルが作れます」 (EN "Pick your faves to get your own timetable"). At any other address no such line SHALL be shown.

#### Scenario: From a tier list on X
- **WHEN** a visitor opens Welcome from an address with `utm_source=share` and `utm_campaign=tier`
- **THEN** the line 「あなたも推しの遠征 Tier 表を作ろう」 is shown next to [Get Started]

#### Scenario: Any other visitor
- **WHEN** a visitor opens Welcome with no campaign values
- **THEN** no line about what the visitor can make is shown

## MODIFIED Requirements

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
