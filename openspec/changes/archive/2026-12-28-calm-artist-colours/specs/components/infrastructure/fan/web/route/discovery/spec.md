## ADDED Requirements

### Requirement: Artist bubbles look like soft foam

The body of an artist's bubble SHALL look like a pale, soft film: see-through at its centre, where at most 25% of the background is covered, strongest between 85% and 100% of its radius, and faded out to nothing within 10% beyond the radius. It SHALL be the same in every direction from its centre, with no highlight, no reflection and no outline. A ghost placeholder bubble SHALL have the same shape in its own violet.

#### Scenario: An artist's bubble
- **WHEN** Discovery shows Vaundy's bubble
- **THEN** the background shows through its centre, its colour is strongest near the edge, and the edge fades into the background without a line
- **AND** no part of the body is a white highlight

#### Scenario: A tapped bubble flies into the orb
- **WHEN** a fan taps Vaundy's bubble
- **THEN** the bubble that swells and then flies into the Discovery Orb has the same body as it had in the field, in the same colour, and is not a solid disc

#### Scenario: A ghost placeholder bubble
- **WHEN** a cold visit shows ghost placeholder bubbles
- **THEN** each has the same see-through centre and faded edge in violet, fainter than an artist's bubble, so its shape does not change when an artist takes its place

### Requirement: Bubbles at rest drift

While Animation is on (route/settings "The fan can stop the decorative motion"), every bubble, a ghost placeholder included, SHALL drift slowly and endlessly around its place, at most 6 px away on each axis, neighbours moving nearly together, its body stretching by at most 2%. While Animation is off, it SHALL be round and at its place. A tap SHALL act on the bubble shown under the finger, and what follows SHALL start where that bubble is shown.

#### Scenario: The fan only watches
- **WHEN** the bubbles have come to rest, Animation is on and the fan does not touch the field for 60 s
- **THEN** every bubble keeps moving, and none is ever more than 6 px from its resting place on either axis
- **AND** a bubble's width and height never differ from its resting size by more than 2%, and its name is not stretched

#### Scenario: Animation off
- **WHEN** the bubbles have come to rest and Animation is off
- **THEN** no bubble moves or stretches until the field changes or the canvas is resized

#### Scenario: Tap on a drifting bubble
- **WHEN** a bubble is shown 6 px to the right of its resting place and the fan taps it just inside its right edge
- **THEN** that artist is followed, and the burst starts where the bubble was shown

### Requirement: The Artists view looks like it is under water

Behind the search bar and the bubbles, the Artists view SHALL show faint shafts of light from above, the rippling light of a water surface, strongest at the top, and a few tiny rising air bubbles. All three SHALL move slowly while Animation is on (route/settings "The fan can stop the decorative motion"), stand still while it is off, and take no tap. The search results and the Concerts view SHALL be shown without them, so that nothing moves behind their text.

#### Scenario: The bubble field is shown
- **WHEN** the fan opens Discovery's Artists view with Animation on
- **THEN** the light shafts sway, the rippling light moves and the air bubbles rise, behind the bubbles and the search bar
- **AND** a tap on them reaches the bubble field

#### Scenario: Water with Animation off
- **WHEN** the fan opens Discovery's Artists view with Animation off
- **THEN** the light shafts, the rippling light and the air bubbles are shown and stand still

#### Scenario: Search and the Concerts view
- **WHEN** the fan searches, or switches to the Concerts view
- **THEN** the light shafts, the rippling light and the air bubbles are not shown, and they are shown again when the fan returns to the bubble field

## MODIFIED Requirements

### Requirement: DNA Extraction UI Concept
The system SHALL provide a gamified artist discovery interface using a "DNA Extraction" metaphor with an interactive orb (glass sphere) UI that collects user preferences, with visual differentiation per artist and onboarding guidance.

#### Scenario: Initial bubble display with Discovery Orb
- **WHEN** a guest or a signed-in fan opens the Discovery screen
- **THEN** the system SHALL display artist bubbles in the center area using physics-based animation, as many as "The bubble field's size sets how many bubbles it shows" states
- **AND** the system SHALL display a "Music Discovery Orb" (glass sphere UI) at the bottom of the screen
- **AND** the orb SHALL serve as a visual inventory for collected artists

#### Scenario: Per-artist bubble color differentiation
- **WHEN** artist bubbles are rendered
- **THEN** each bubble SHALL have a unique gradient in the artist's bubble colours (global/design-tokens "Artist colours"), derived from the artist's name alone
- **AND** the colors SHALL provide visual variety across the bubble field (not uniform purple)

#### Scenario: Onboarding guidance overlay
- **WHEN** the Discovery screen is displayed for the first time during onboarding
- **THEN** the page-help sheet for Discovery SHALL NOT open on its own
- **AND** the bubble-field guide moment SHALL guide the fan, as "The bubble field's guide moment" states
- **AND** the onboarding progress SHALL be shown in the page header, as "Onboarding progress in the page header" states

#### Scenario: Background visual depth
- **WHEN** Discovery's Artists view is displayed
- **THEN** the background SHALL include the water of "The Artists view looks like it is under water" to create depth
- **AND** the water SHALL NOT compete with the foreground bubbles and orb for attention

### Requirement: Physics-Based Bubble Animation
The system SHALL implement smooth, natural bubble movement using physics simulation. With a field showing 50 bubbles on the frame reference setup, the bubble field SHALL keep a median frame interval of at most 17 ms and a 95th-percentile frame interval of at most 34 ms while the fan does not touch it, and in the 2.5 s after a tap on a bubble no frame SHALL take longer than 200 ms and at most 5 frames SHALL take longer than 50 ms, each as the median of about 5 runs. The frame reference setup is desktop Chrome with GPU rendering, device emulation at a 412 × 1,200 px viewport (where the field shows 50 bubbles) and 4x CPU throttling, on a guest's field of 50 artists, on a computer on mains power. The bounds hold with motion enabled; decorative animations elsewhere on the screen count toward them.

#### Scenario: Realistic bubble physics
- **WHEN** artist bubbles are displayed
- **THEN** the system SHALL use a physics engine (e.g., Matter.js, D3.js force simulation)
- **AND** bubbles SHALL float, bounce, and interact naturally
- **AND** performance SHALL be optimized for mobile devices using component optimization or Canvas/WebGL rendering

#### Scenario: Idle field of 50 bubbles
- **WHEN** a guest's field of 50 bubbles is shown about 5 times on the frame reference setup and the fan does not touch it
- **THEN** the median over those runs of the median frame interval is at most 17 ms
- **AND** the median over those runs of the 95th-percentile frame interval is at most 34 ms

#### Scenario: Tap on a bubble in a field of 50
- **WHEN** the fan taps an artist bubble in a field of 50, about 5 times on the frame reference setup, and each time similar artists arrive and enter the field
- **THEN** the median over those runs of the longest frame in the 2.5 s after the tap is at most 200 ms
- **AND** the median over those runs of the number of frames longer than 50 ms in that window is at most 5

#### Scenario: Bubbles at rest stay where they are
- **WHEN** the bubbles have come to rest and the fan does not touch the field
- **THEN** no bubble's resting place moves until the field changes or the canvas is resized
- **AND** any movement the fan still sees is the drift around that place ("Bubbles at rest drift")

#### Scenario: Field change wakes the bubbles at rest
- **WHEN** a bubble is removed from or added to a field whose bubbles are at rest
- **THEN** the remaining bubbles move again under gravity, and none stays floating where the removed bubble held it up

#### Scenario: Bubbles that come back to a full field come to rest apart
- **WHEN** the answers for a follow's similar artists push bubbles out of the field and a later answer brings some of them back, so they enter a field where other bubbles already rest
- **THEN** once the field is at rest no bubble rests on top of another: no two bubbles overlap by a third of the smaller radius or more
