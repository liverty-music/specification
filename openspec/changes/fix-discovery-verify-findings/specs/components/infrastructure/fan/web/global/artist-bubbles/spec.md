## MODIFIED Requirements

### Requirement: Growing orb behind a fixed bubble floor
The orb SHALL grow in radius as the user follows more artists, upward from its baseline at the bottom of the bubble field. The floor that bubbles never cross SHALL be set once for a bubble field size: 20 px above the top of the orb at its 3-follow radius, or higher when the page keeps a band at the field's bottom edge clear for a control of its own, so that the floor never lies inside that band. It SHALL NOT move as the orb grows. The orb, its orbitals and its light rays SHALL be drawn behind the bubbles, so a larger orb passes behind the lowest bubbles; the burst, the comet trail and the absorption of a tapped bubble SHALL be drawn in front of the bubbles.

#### Scenario: Orb radius increases on follow
- **WHEN** the follow count increases from N to N+1
- **THEN** the orb radius SHALL increase according to the stage params formula
- **AND** the orb SHALL start growing toward the new radius on the next frame and reach it in about 200 ms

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
