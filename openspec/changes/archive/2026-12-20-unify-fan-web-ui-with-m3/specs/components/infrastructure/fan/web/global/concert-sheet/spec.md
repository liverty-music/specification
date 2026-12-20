## MODIFIED Requirements

### Requirement: The hero image arrives gently
The hero image SHALL arrive as UI Primitives "An image loaded from the network arrives once decoded" states: its box keeps the loaded size and shows the skeleton, the image fades in only after it is decoded, and when it cannot be loaded the hero is removed so the sheet reads as it does for an artist without a hero.

#### Scenario: Skeleton while the image loads
- **WHEN** the detail sheet opens and the hero image has not loaded yet
- **THEN** the hero's box has the same size it will have once the image is shown, and it shows the skeleton
- **AND** nothing below the hero moves when the image arrives

#### Scenario: Image fades in after decoding
- **WHEN** the hero image has loaded and been decoded
- **THEN** the image goes from transparent to opaque over the skeleton's place in 300 ms, through intermediate opacities and without overshoot, and the skeleton ends

#### Scenario: Image cannot be loaded
- **WHEN** the hero image cannot be loaded
- **THEN** the hero is removed and the sheet shows the layout it has for an artist without a hero
- **AND** no skeleton stays on screen

#### Scenario: Reduced motion
- **WHEN** the fan has asked the system for reduced motion and the detail sheet opens
- **THEN** the skeleton does not animate, and the image replaces it through a fade of 100 ms or less
