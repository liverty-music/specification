## MODIFIED Requirements

### Requirement: Material 3 Expressive expansion and spring motion

Opening and closing the launcher SHALL use physics-based (spring) motion rather than
a fixed linear ease: on open, each action item SHALL travel from the action menu along the
arc to its place with a springy, slightly overshooting motion while it fades in, in a
brief staggered sequence starting with the item closest to the action menu; on close, the
items SHALL travel back into the action menu. The glyph SHALL morph between the equalizer and
the close affordance, and the equalizer bars SHALL bounce once at the moment the
launcher opens. While the action menu is collapsed, the bars SHALL rise and fall gently without end, each over its own period of 3 to 5 seconds so they do not move in step, unless the Animation setting is off (route/settings "The fan can stop the decorative motion"). A scrim SHALL dim the page behind the open arc and SHALL take every tap outside the arc's items: such a tap SHALL only close the arc, never reach the page beneath. The action menu SHALL stay above the scrim as the close affordance.
All motion SHALL respect the `prefers-reduced-motion: reduce` user preference by
landing the same end state without overshoot, travel, stagger or bounce. The open
arc SHALL maintain strong contrast between its items and the dimmed page behind it.

#### Scenario: Expansion uses spring motion

- **WHEN** the user opens the launcher
- **THEN** each item SHALL start at the action menu and travel along the arc to its place with a springy (overshooting) motion while fading in
- **AND** the items SHALL enter in a short staggered sequence, closest to the action menu first
- **AND** the glyph SHALL morph from the equalizer to the close affordance, the bars bouncing once

#### Scenario: Idle glyph sways

- **WHEN** the action menu is collapsed and Animation is on
- **THEN** the equalizer bars SHALL rise and fall slowly, out of step with one another

#### Scenario: Idle glyph is still

- **WHEN** the action menu is collapsed and Animation is off
- **THEN** the equalizer bars SHALL NOT move

#### Scenario: Reduced motion lands the end state without bounce

- **WHEN** the user has `prefers-reduced-motion: reduce` enabled
- **AND** the user opens or closes the launcher
- **THEN** the items SHALL appear in or disappear from their places without travel, overshoot, stagger or bounce
- **AND** the launcher SHALL remain fully functional

#### Scenario: Expanded panel keeps strong contrast

- **WHEN** the action arc is open
- **THEN** each item SHALL be visually distinct (strong contrast) from the dimmed page behind it
