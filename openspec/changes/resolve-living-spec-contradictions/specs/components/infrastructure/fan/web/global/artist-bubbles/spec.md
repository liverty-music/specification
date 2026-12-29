## MODIFIED Requirements

### Requirement: Bubble Absorption Animation
The system SHALL provide satisfying visual feedback when users select artists by first bursting the tapped bubble in place and then animating its color into the Discovery Orb, with accumulating visual intensity and comet trail effects.

#### Scenario: Artist selection bursts then absorbs
- **WHEN** a user taps an artist bubble
- **THEN** the bubble SHALL first play a burst effect at the tap point (see "Bubble Burst On Tap") before the absorption animation begins
- **AND** after the burst, the bubble SHALL shrink and trace a path toward the Discovery Orb at the bottom
- **AND** the bubble SHALL be absorbed into the orb with a dissolve effect
- **AND** if comet trail is enabled by the current stage level, the bubble SHALL leave a colored trail along its path
- **AND** on absorption completion, the orb SHALL trigger a shockwave ring (if enabled by stage level)
- **AND** the orb's color SHALL incorporate the absorbed bubble's hue

#### Scenario: Color injection uses bubble's existing hue
- **WHEN** a bubble is absorbed into the orb
- **THEN** the orb SHALL absorb the same hue used to render that bubble's gradient
- **AND** 10-15 particles SHALL be replaced with the injected hue (each within 10 degrees of it, at random)
- **AND** `swirlIntensity` SHALL spike to 1.0 for a transient visual burst
- **AND** the hue SHALL be appended to the color palette for use by orbital particles and light rays

#### Scenario: Orb visual evolution with stage-level escalation
- **WHEN** the user follows more artists
- **THEN** the orb's visual presentation SHALL be determined by a stage-parameter mapping keyed to the follow count
- **AND** the orb radius, orbital count, light ray count, breathing amplitude, and ground glow SHALL all be driven by the parameters for that stage
- **AND** each follow SHALL produce a visibly distinct escalation in effects

#### Scenario: First follow has maximum visual impact
- **WHEN** the user follows their first artist (followCount goes from 0 to 1)
- **THEN** the orb radius SHALL grow from its zero-follow to its one-follow radius (Stage-level escalation system: 24 px to 32.4 px on a 600 px tall field)
- **AND** the breathing pulse SHALL begin
- **AND** the visible particle count SHALL increase noticeably

#### Scenario: Effective swirl combines base and transient
- **WHEN** the orb animation loop runs
- **THEN** `baseIntensity` SHALL be computed as `1 - 1 / (1 + followCount * 0.5)` (diminishing returns curve)
- **AND** the particle speed multiplier SHALL be `1 + (baseIntensity + swirlIntensity) * 2`
- **AND** `swirlIntensity` SHALL decay over ~1000ms as before
- **AND** `baseIntensity` SHALL NOT decay within the same page session

### Requirement: Bubble Hue Injection into Orb Particles

When an artist bubble is absorbed into the discovery orb, the orb's particle system SHALL incorporate the bubble's hue, visually reflecting the followed artist's color identity.

#### Scenario: Follow triggers color injection

- **WHEN** an artist bubble completes its absorption animation into the orb center
- **THEN** the orb's particle system SHALL give 10-15 of its existing particles the absorbed bubble's hue, each within 10 degrees of it
- **AND** the replacement SHALL keep the total particle count constant (no net growth)
- **AND** those particles SHALL keep their angle, radius, speed, size and opacity

#### Scenario: Accumulated follows produce diverse orb colors

- **WHEN** a user has followed 3 artists with hues 142 (green), 287 (purple), and 35 (orange)
- **THEN** the orb SHALL contain particles in all three hue families mixed with the base hue range (220-280)
- **AND** the visual effect SHALL be a multi-colored particle swirl representing the user's "Music DNA"

#### Scenario: Hue comes from bubble's existing rendering color

- **WHEN** the absorption animation fires for a bubble
- **THEN** the hue applied to the orb's particle system SHALL be the same hue used to render that bubble on the canvas
- **AND** the system SHALL NOT re-compute the hue from the artist name

### Requirement: Stage-level escalation system
The system SHALL calculate visual effect parameters from the follow count using a stage-level model, where each follow advances the stage by one level. The follow count is this Discovery session's follow gestures ("The orb's stage level counts only this session's follow gestures"). The calculation SHALL be implemented as a pure function of the follow count and the bubble field's height, separate from rendering logic. Full visual intensity SHALL be reached at follow 5.

#### Scenario: Stage parameters at zero follows
- **WHEN** the follow count is 0
- **THEN** the stage parameters SHALL be: orb radius 24, orbital count 0, light ray count 0, ground glow intensity 0, shockwave effect off, comet trail effect off, nebula layer count 0, vortex trail length 0, beat tempo (BPM) 0, strobe effect off, orbital tail arc 0, and orbital size 2

#### Scenario: Stage parameters at one follow
- **WHEN** the follow count is 1 and the bubble field is 600 px tall
- **THEN** the stage parameters SHALL be: orb radius 32.4, breathing amplitude greater than 0, orbital count 2, particle visibility ratio greater than 0.3, ground glow intensity greater than 0, vortex trail length 2, and orbital size 4

#### Scenario: Stage parameters at two follows
- **WHEN** the follow count is 2
- **THEN** the stage parameters SHALL be: orbital count 5, light ray count 2, nebula layer count 1, beat tempo (BPM) greater than 0, and orbital tail arc greater than 0

#### Scenario: Stage parameters at three follows
- **WHEN** the follow count is 3
- **THEN** the stage parameters SHALL be: shockwave effect on, comet trail effect on, strobe effect on, vortex trail length 6, and light ray count 6

#### Scenario: Stage parameters at four follows
- **WHEN** the follow count is 4
- **THEN** the stage parameters SHALL be: nebula layer count 3, orbital tail arc 45, orbital size 8, and orbital count 11

#### Scenario: Stage parameters at five follows (full show)
- **WHEN** the follow count is 5
- **THEN** the stage parameters SHALL reach maximum intensity: light ray count 12 or more, orbital count 12, beat tempo (BPM) 2.0, light ray intensity 0.35 or more, and all effect features enabled

#### Scenario: Stage parameters at six or more follows
- **WHEN** the follow count is 6 or more
- **THEN** the stage parameters SHALL be the same maximum intensity values as follow 5 (all effects capped at full show level)

#### Scenario: Stage params are deterministic
- **WHEN** the stage parameters are calculated multiple times with the same follow count and bubble field height
- **THEN** the result SHALL be identical each time (pure function, no side effects)
