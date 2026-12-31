# Spec Delta

## ADDED Requirements

### Requirement: The Timetable celebration
The system SHALL present the celebration overlay on the Timetable once the timetable is real (home area set and data loaded), for "The light celebration tier" only.

#### Scenario: Celebration gated on timetable readiness
- **WHEN** the Timetable is reached during onboarding and the home-area prompt is open
- **THEN** the system SHALL NOT show the celebration overlay, and SHALL decide once the home area is chosen and the data has loaded

#### Scenario: After sign-up
- **WHEN** a newly signed-up fan reaches the Timetable
- **THEN** no celebration overlay is shown

### Requirement: The light celebration is shown at most once
The light celebration SHALL be shown at most once on the device, and counts as shown once the overlay has opened.

#### Scenario: Celebration does not replay
- **WHEN** a fan who has seen it returns to the Timetable
- **THEN** it SHALL NOT be displayed again

### Requirement: The first-launch celebration adds confetti, sound and vibration
On the first launch from the home screen (home-screen-install), the celebration overlay SHALL also burst confetti from the centre with pieces of varied size, shape, speed and rotation, play one short celebratory sound unless sound is muted, and vibrate briefly once where the device can, each only where the browser allows it.

#### Scenario: First launch with sound on
- **WHEN** the first-launch celebration appears after the fan has pressed on the page, with sound not muted
- **THEN** confetti bursts, one celebratory sound plays and the device vibrates once

## MODIFIED Requirements

### Requirement: Celebration Reveals the Timetable Behind the Text

The celebration overlay SHALL make its own text the only text the fan can read. Behind the overlay, the timetable or the Timetable empty state SHALL be dimmed and blurred so that none of its text can be read through the overlay, while the shapes and colors of the timetable stay faintly visible. The headline SHALL enter by scaling up past its full size and settling back to it. Tier gating, once-per-tier behaviour and tap-to-dismiss are defined by "The Timetable celebration".

#### Scenario: Empty-state text behind the post-signup celebration cannot be read

- **WHEN** a celebration is shown over the Timetable empty state
- **THEN** the empty-state text SHALL NOT be readable through the overlay
- **AND** the headline and body of the celebration SHALL be fully legible

#### Scenario: Heading and sub-text stay legible over bright cards

- **WHEN** the light celebration is shown over bright timetable cards
- **THEN** the card colors SHALL remain faintly visible
- **AND** no card text SHALL be readable through the overlay
- **AND** the three celebration lines SHALL be fully legible

#### Scenario: Timetable colors remain visible at the screen edges

- **WHEN** the celebration overlay is displayed over the loaded timetable
- **THEN** the timetable's card colors SHALL remain faintly visible at the screen edges
- **AND** no timetable text SHALL be readable through the overlay

#### Scenario: Existing celebration behavior is preserved

- **WHEN** the celebration overlay is shown in either tier
- **THEN** tier gating, at-most-once-per-tier behaviour and tap-to-dismiss SHALL follow "The Timetable celebration"

## REMOVED Requirements

### Requirement: Two-Tier Celebration Overlay
**Reason**: There is no celebration right after sign-up any more; the sign-up quest ticket is stamped and torn instead
**Migration**: Replaced by "The Timetable celebration", "The light celebration is shown at most once" and "The first-launch celebration adds confetti, sound and vibration"

### Requirement: Each celebration tier is shown at most once
**Reason**: There is no celebration right after sign-up any more; the sign-up quest ticket is stamped and torn instead
**Migration**: Replaced by "The Timetable celebration", "The light celebration is shown at most once" and "The first-launch celebration adds confetti, sound and vibration"

### Requirement: The post-signup celebration tier
**Reason**: There is no celebration right after sign-up any more; the sign-up quest ticket is stamped and torn instead
**Migration**: Replaced by "The Timetable celebration", "The light celebration is shown at most once" and "The first-launch celebration adds confetti, sound and vibration"

### Requirement: The post-signup celebration adds confetti, sound and vibration
**Reason**: There is no celebration right after sign-up any more; the sign-up quest ticket is stamped and torn instead
**Migration**: Replaced by "The Timetable celebration", "The light celebration is shown at most once" and "The first-launch celebration adds confetti, sound and vibration"

### Requirement: Celebration sound and vibration wait for a tap on the page
**Reason**: There is no celebration right after sign-up any more; the sign-up quest ticket is stamped and torn instead
**Migration**: Replaced by "The Timetable celebration", "The light celebration is shown at most once" and "The first-launch celebration adds confetti, sound and vibration"
