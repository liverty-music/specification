## MODIFIED Requirements

### Requirement: Swap tile switches between the Artists view and the Concerts view

Discovery SHALL show a swap tile beside the orb to a signed-in fan, and no swap tile to a guest. The tile SHALL sit inside the band below the floor that bubbles never cross, so that no bubble and no part of the orb is ever drawn under the tile and the bubble field keeps the same size it has without the tile. The tile SHALL sit on the dominant-hand side of the orb, just outside the largest size the orb can grow to: on a 375 px wide screen, right-handed, its centre is between 260 px and 300 px from the left edge. In left-handed mode (the action menu's handedness setting) it SHALL be mirrored to the left of the orb.

The tile's icon SHALL draw two arrows in a loop, one magenta and one cyan. The glyph of the view on screen SHALL be drawn large over the arrows, and the glyph of the other view SHALL be drawn as a small badge in the tile's bottom corner: the artist bubbles are three bubbles (purple, teal and gold) with small sparkles, and the Concerts view is a ticket marked LIVE with a white location pin. The tile SHALL show no text label. Its accessible name SHALL name the view a tap leads to: 「ライブ」 on the artist bubbles and 「アーティスト」 on the Concerts view (English: "Concerts" and "Artists").

A tap SHALL switch the view. The arrows SHALL make a half turn, always in the same direction, while the two glyphs trade places and sizes with a spring motion, and the view SHALL turn over like a card (the old view turns edge-on, then the new one turns in); the whole motion SHALL end within 700 ms. With a reduced-motion preference the view and the icon SHALL change through a fade of at most 100 ms, without movement.

#### Scenario: A guest sees no swap tile
- **WHEN** a guest opens Discovery
- **THEN** no swap tile is shown and the bubble field has the same size it has for a signed-in fan

#### Scenario: The tile never covers the bubble field
- **WHEN** Discovery shows the artist bubbles on a 375 px wide screen for a fan whose orb has reached its largest size
- **THEN** no bubble and no part of the orb is drawn under the swap tile
- **AND** the bubble field has the same height as it would without the tile

#### Scenario: Switching to the Concerts view
- **WHEN** the fan taps the swap tile on the artist bubbles
- **THEN** Discovery shows the Concerts view: the stage header directly under the page header, and the concert list
- **AND** the tile shows the ticket glyph large and the bubbles as the corner badge, and its accessible name is 「アーティスト」

#### Scenario: Switching back to the artist bubbles
- **WHEN** the fan taps the swap tile on the Concerts view
- **THEN** Discovery shows the artist bubbles and the search bar again
- **AND** the tile shows the bubbles large and the ticket as the corner badge, and its accessible name is 「ライブ」

#### Scenario: Reduced motion
- **WHEN** a fan with a reduced-motion preference taps the swap tile
- **THEN** the view and the icon change through a fade of at most 100 ms, and neither the tile's arrows nor the view turns

#### Scenario: Left-handed mode
- **WHEN** the fan has turned on left-handed mode
- **THEN** the swap tile sits to the left of the orb, mirrored

#### Scenario: A snack bar is open
- **WHEN** a snack bar opens on Discovery, for example after a follow that finds concerts
- **THEN** the snack bar sits above the swap tile, as "Snack bars sit above the bottom navigation and any floating control" states, and the tile does not move
- **AND** the tile stays tappable

#### Scenario: Search mode
- **WHEN** the fan types in the search bar
- **THEN** the swap tile is hidden, and returns when search mode ends

#### Scenario: The action menu is open
- **WHEN** the action menu action arc is open on Discovery
- **THEN** a tap on the swap tile only closes the arc, as for any page content under the arc's scrim

## ADDED Requirements

### Requirement: The first bubble field bleeds in

When Discovery draws a field for the first time on a visit (the ghost bubbles of a cold load, or the artists when they arrive before any ghost is drawn), each bubble SHALL bleed into the field instead of appearing in one frame: a soft glow in the bubble's colour SHALL spread from its centre first, then the bubble's body SHALL fade in over 700 ms without overshoot while it rises about 10 px into place and grows from 82% to its full size with a slight overshoot, over 900 ms. Bubbles SHALL start in a scattered order, all within 650 ms of the first. The artist name keeps its own timing ("Revealed bubble names fade in on real time"). Re-entry that paints the cached field SHALL show the bubbles in place with no entrance, and bubbles that join a field already on screen (similar artists) keep their own entrance. The entrance SHALL hold the frame bounds of "Physics-Based Bubble Animation". Under reduced motion each bubble SHALL fade in over at most 100 ms without moving or growing.

#### Scenario: Cold visit
- **WHEN** a guest opens Discovery with no cached field
- **THEN** each bubble's glow appears before its body, the bodies fade in and rise into place over about 700 to 900 ms, and the bubbles do not all start in the same frame
- **AND** every bubble has started within 650 ms of the first

#### Scenario: Re-entry
- **WHEN** the fan returns to Discovery within the session and the cached field is painted
- **THEN** the bubbles are shown in place with no entrance

#### Scenario: Frame budget holds
- **WHEN** a guest's field of 50 bubbles bleeds in about 5 times on the frame reference setup
- **THEN** the median over those runs of the 95th-percentile frame interval during the entrance is at most 34 ms

#### Scenario: Reduced motion
- **WHEN** the fan has asked for reduced motion and opens Discovery with no cached field
- **THEN** each bubble fades in over at most 100 ms, without moving or growing
