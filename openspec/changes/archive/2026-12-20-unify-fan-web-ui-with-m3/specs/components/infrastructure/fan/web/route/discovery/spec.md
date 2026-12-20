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

### Requirement: Following artists on Discovery

The system SHALL provide an engaging, gamified interface for users to discover and follow artists from the catalog's artist listings. A guest's follows are kept on the device and not sent to the server; a signed-in fan's follows are sent to the server. After each follow the system SHALL look up the artist's concerts already in the catalog and count the followed artists that have upcoming concerts; it SHALL NOT start a concert search itself (a first follow starts one on the server, as the story stories/follow-an-artist describes). A follow SHALL show at once; following an artist that is already followed SHALL change nothing; when a signed-in fan's follow fails, it SHALL be undone, the artist's bubble returns and an error snack is shown, except as follows. When the fan already follows as many artists as their plan allows (a guest: 30), the follow SHALL NOT be made and the follow-limit sheet SHALL open for the tapped artist instead; when the server refuses a follow because the fan is at the limit, the follow SHALL be undone, the bubble returns and the same sheet opens, with no error snack. When the server refuses it because the fan has newly followed 50 artists today, the follow SHALL be undone and a snack SHALL say 「今日フォローできるのは50組までです。明日またお試しください。」 This applies to a follow from a bubble and from a search result alike. While the fan is onboarding, the onboarding progress in the page header SHALL show how close the timetable is to ready and SHALL turn into a link to the Timetable when ready. Navigation to the Timetable is never forced. While the onboarding progress is below 100%, the Timetable tab of the bottom navigation keeps the fan on Discovery (story complete-onboarding, "Onboarding is one latched state"); from 100% on, the fan opens the Timetable at their own pace.

#### Scenario: Guest user follows artist via bubble tap

- **WHEN** a guest user (in onboarding) taps an artist bubble
- **THEN** the system SHALL trigger the absorption animation
- **AND** the system SHALL keep the follow on the device
- **AND** the system SHALL look up the artist's concerts already in the catalog
- **AND** the system SHALL NOT call any backend RPC for the follow operation itself

#### Scenario: Guest follow default hype level

- **WHEN** a guest follows an artist
- **THEN** the follow is kept on the device at hype level Nearby

#### Scenario: Ready timetable is offered without a spotlight

- **WHEN** an onboarding fan's follows reach the ready value of the onboarding progress
- **THEN** the header progress becomes the 「完成しました！」 link
- **AND** no spotlight or coach mark is shown on the bottom navigation
- **AND** the fan MAY open the Timetable from the Timetable tab whenever they choose

#### Scenario: Pre-seeded follows on page reload

- **WHEN** the discovery page loads during onboarding
- **THEN** the system SHALL restore the follows kept on the device into the active follow list
- **AND** the system SHALL look up the catalog's concerts for every restored artist

#### Scenario: Snack notification on concert found

- **WHEN** the lookup for a followed artist finds at least one concert in the catalog
- **THEN** the system SHALL display a snack notification indicating the artist has upcoming events

#### Scenario: Following an already-followed artist

- **WHEN** a fan taps an artist they already follow
- **THEN** nothing changes and no request is sent

#### Scenario: Signed-in follow fails

- **WHEN** a signed-in fan follows an artist and the follow fails
- **THEN** the artist is no longer shown as followed and its bubble returns to the field
- **AND** an error snack tells the fan that the follow failed

#### Scenario: Signed-in fan at the limit taps a bubble

- **WHEN** a LIVE HOUSE fan who follows 30 artists taps an artist bubble
- **THEN** no follow is made, the bubble stays in the field, and the follow-limit sheet opens

#### Scenario: Server refuses at the limit

- **WHEN** a signed-in fan follows an artist and the server refuses it because the fan is at the limit
- **THEN** the artist is no longer shown as followed, its bubble returns, the follow-limit sheet opens, and no error snack is shown

#### Scenario: Guest at 30 taps a bubble

- **WHEN** a guest who follows 30 artists taps an artist bubble
- **THEN** no follow is kept on the device and the follow-limit sheet opens with the Sign Up invitation
- **AND** the sheet stays open until the fan closes it, also when the bubble was tapped on a touch screen

#### Scenario: Daily cap reached

- **WHEN** a signed-in fan follows an artist and the server refuses it because the fan has newly followed 50 artists today
- **THEN** the follow is undone and a snack says 今日フォローできるのは50組までです。明日またお試しください。

### Requirement: Physics-Based Bubble Animation
The system SHALL implement smooth, natural bubble movement using physics simulation. With a field showing 50 bubbles on the frame reference setup, the bubble field SHALL keep a median frame interval of at most 17 ms and a 95th-percentile frame interval of at most 34 ms while the fan does not touch it, and in the 2.5 s after a tap on a bubble no frame SHALL take longer than 200 ms and at most 5 frames SHALL take longer than 50 ms, each as the median of about 5 runs. The frame reference setup is a real Android phone running Chrome (the owner's own phone), connected for remote debugging, on a guest's field of 50 artists in a field that shows 50 bubbles, with no CPU throttling. The device, its Android version and its Chrome version are recorded with each measurement. The bounds hold with motion enabled; decorative animations elsewhere on the screen count toward them.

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
- **THEN** no bubble moves until the field changes or the canvas is resized

#### Scenario: Field change wakes the bubbles at rest
- **WHEN** a bubble is removed from or added to a field whose bubbles are at rest
- **THEN** the remaining bubbles move again under gravity, and none stays floating where the removed bubble held it up

#### Scenario: Bubbles that come back to a full field come to rest apart
- **WHEN** the answers for a follow's similar artists push bubbles out of the field and a later answer brings some of them back, so they enter a field where other bubbles already rest
- **THEN** once the field is at rest no bubble rests on top of another: no two bubbles overlap by a third of the smaller radius or more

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
