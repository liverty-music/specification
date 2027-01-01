## MODIFIED Requirements

### Requirement: Swirl Animation on Follow

The orb SHALL play a swirl animation when a new artist color is injected, making the color mixing visually dynamic.

#### Scenario: Swirl triggers on color injection

- **WHEN** a new artist color is injected into the orb
- **THEN** the orb's particle rotation speed SHALL increase by 2x normal speed, on top of the speed the follow count gives (see "Effective swirl combines base and transient")
- **AND** that increase SHALL decay smoothly to none over approximately 1000ms
- **AND** the glow intensity SHALL temporarily increase by 0.4 (additive with pulse)

#### Scenario: Swirl during reduced motion preference

- **WHEN** the user has `prefers-reduced-motion: reduce` enabled
- **THEN** the color injection SHALL still occur (particles change hue)
- **BUT** the rotation speed boost SHALL be suppressed (remain at 1x)
- **AND** the glow intensity boost SHALL be suppressed

#### Scenario: Multiple rapid follows

- **WHEN** a user follows two artists in quick succession (within 1 second)
- **THEN** each follow SHALL inject its own color independently
- **AND** the speed increase SHALL start again from its full 2x on each injection, and SHALL NOT add up
- **AND** the particle count SHALL remain constant

### Requirement: Orb pulse on follow

The central Music discovery orb SHALL pulse each time an artist is followed, providing visual feedback that the selection was registered. With reduced motion the pulse SHALL brighten the orb without changing the size of anything it draws.

#### Scenario: Bubble tap triggers orb pulse
- **WHEN** a bubble is tapped and the follow operation succeeds
- **THEN** the orb SHALL respond to the updated follow count
- **AND** the orb SHALL play a pulse animation
- **AND** the orb's base glow intensity SHALL increase according to the easing curve

#### Scenario: Pulse during reduced motion preference
- **WHEN** a user with `prefers-reduced-motion: reduce` enabled follows an artist
- **THEN** the orb SHALL brighten for about 300ms
- **AND** the glow and the particles SHALL keep their size while it does
