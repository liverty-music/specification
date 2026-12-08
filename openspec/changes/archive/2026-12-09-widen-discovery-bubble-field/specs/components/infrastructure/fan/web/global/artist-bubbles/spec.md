## ADDED Requirements

### Requirement: Growing orb behind a fixed bubble floor
The orb SHALL grow in radius as the user follows more artists, upward from its baseline at the bottom of the bubble field. The floor that bubbles never cross SHALL be set once for a bubble field size: 20 px above the top of the orb at its 3-follow radius, or higher when the page keeps a band at the field's bottom edge clear for a control of its own, so that the floor never lies inside that band. It SHALL NOT move as the orb grows. The orb, its orbitals and its light rays SHALL be drawn behind the bubbles, so a larger orb passes behind the lowest bubbles; the burst, the comet trail and the absorption of a tapped bubble SHALL be drawn in front of the bubbles.

#### Scenario: Orb radius increases on follow
- **WHEN** the follow count increases from N to N+1
- **THEN** the orb radius SHALL increase according to the stage params formula
- **AND** the orb SHALL render at the new radius on the next frame

#### Scenario: The floor stays where it is as the orb grows
- **WHEN** the orb grows from its zero-follow radius to its largest radius
- **THEN** the bubble floor does not move and no bubble at rest is pushed by the orb's growth

#### Scenario: A grown orb passes behind the bubbles
- **WHEN** the orb has grown past the bubble floor
- **THEN** the bubbles above the floor are drawn over the orb
- **AND** a tap on such a bubble follows that bubble's artist

#### Scenario: The floor moves with the field's size
- **WHEN** the bubble field changes size
- **THEN** the floor is set again from the new field's height, and bubbles below it are moved back above it

#### Scenario: Bubble area remains usable
- **WHEN** the bubble field is at least 400 px tall
- **THEN** at least 65 % of its height lies above the bubble floor

## MODIFIED Requirements

### Requirement: Stage-level escalation system
The system SHALL calculate visual effect parameters from the follow count using a stage-level model, where each follow advances the stage by one level. The calculation SHALL be implemented as a pure function of the follow count and the bubble field's height, separate from rendering logic. Full visual intensity SHALL be reached at follow 5. The orb's radius SHALL follow one curve at every screen width: 24 px at zero follows, rising by the same step with each follow to its largest radius at follow 5, and staying there after. The largest radius SHALL be 11 % of the bubble field's height, and never less than 24 px.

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

#### Scenario: Orb radius growth ceiling
- **WHEN** the bubble field is 600 px tall and the follow count is 5 or more
- **THEN** the orb radius SHALL be 66 px, whatever the screen width

#### Scenario: Stage params are deterministic
- **WHEN** the stage parameters are calculated multiple times with the same follow count and bubble field height
- **THEN** the result SHALL be identical each time (pure function, no side effects)

## REMOVED Requirements

### Requirement: Growing orb with dynamic bubble boundary
**Reason**: The bubble floor rose with the orb, so every follow shrank the field the bubbles could use and the full-width band under the floor stayed empty.
**Migration**: "Growing orb behind a fixed bubble floor" keeps the floor in one place for a field size and draws the orb behind the bubbles.
