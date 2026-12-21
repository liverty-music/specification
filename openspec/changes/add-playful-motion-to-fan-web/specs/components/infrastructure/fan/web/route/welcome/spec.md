## ADDED Requirements

### Requirement: The Welcome demo timetable shows live concerts of curated artists

The demo timetable on the Welcome page ("Guided Product Demo Sequence") SHALL show live concerts of a curated list of popular artists, whose ids and display names come from the app's runtime configuration. It SHALL ask ConcertService for those artists' concerts as seen from a fixed home of Tokyo (JP, JP-13), so the concerts are sorted into the home, nearby and away lanes as for a fan living there. It SHALL show only concerts on or after today's date in Japan, because a sample dated in the past tells a visitor the service is stale. Concerts whose performer could not be resolved SHALL NOT be shown. Date rows SHALL be added in date order until the rows shown hold 30 concerts or more, and no row SHALL be added after that. When fewer than 5 of the curated artists have an upcoming concert, the demo SHALL NOT be shown and the hero offers its call to action instead. Tapping a concert card SHALL open the concert sheet, as "Interactive Timetable Detail" describes.

#### Scenario: Live concerts from Tokyo
- **WHEN** the Welcome page loads and at least 5 curated artists have upcoming concerts
- **THEN** the demo timetable shows their concerts in the home, nearby and away lanes as seen from Tokyo

#### Scenario: No past concert in the demo
- **WHEN** the Welcome page renders on 2026-12-14 and a curated artist has concerts on 2026-07-14 and 2027-02-17
- **THEN** the demo shows the concert on 2027-02-17 and not the one on 2026-07-14

#### Scenario: The rows stop at 30 concerts
- **WHEN** the first date rows hold 12, 14 and 9 concerts and more rows follow
- **THEN** the demo shows those three rows (35 concerts) and no later row

#### Scenario: Too few artists with concerts
- **WHEN** fewer than 5 curated artists have an upcoming concert
- **THEN** no demo is shown and the hero shows its call to action

#### Scenario: Unresolved performers are left out
- **WHEN** a concert's performer could not be resolved
- **THEN** that concert's card is not shown

#### Scenario: A card opens the concert sheet
- **WHEN** a visitor taps a concert card in the demo timetable
- **THEN** the concert sheet opens for that concert

## REMOVED Requirements

### Requirement: Live Timetable Preview on Welcome Page
**Reason**: Out of date. The demo timetable is interactive ("Interactive Timetable Detail"), not read-only; the data comes from ConcertService for the curated artists in the runtime configuration, not from `ListWithProximity` with build-time variables; the page is the hero and the guided demo ("Guided Product Demo Sequence"), not two snapped screens; and the guest-friendly copy is "Guest-Friendly Welcome Copy".
**Migration**: See "The Welcome demo timetable shows live concerts of curated artists" in this spec.
