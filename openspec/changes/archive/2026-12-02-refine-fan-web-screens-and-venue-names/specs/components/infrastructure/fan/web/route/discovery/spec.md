## MODIFIED Requirements

### Requirement: Artists view re-experience on Discovery tab
The system SHALL provide the onboarding Artists view as a reusable discovery experience on the Discovery tab, with a simplified grid layout. After following an artist, the Discovery page SHALL call `ConcertService.ListByArtist` to check for existing concerts and update the onboarding progress row. The page SHALL NOT call `SearchNewConcerts` directly.

#### Scenario: Default Artists view display
- **WHEN** the Discovery tab is opened
- **THEN** the system SHALL display the physics-based artist Artists view (same as onboarding)
- **AND** the Discovery Orb SHALL be displayed at the bottom
- **AND** tapping a bubble SHALL trigger the absorption animation and follow the artist (kept on the device for a guest, sent to the server for a signed-in fan)
- **AND** the page SHALL be laid out as the search bar, the onboarding progress row under it while onboarding, and the bubble area filling the rest, with no genre chip row until focus is on the search bar (see "The search bar's trailing slot and the genre chips")

#### Scenario: Genre filtering
- **WHEN** the Artists view is displayed
- **THEN** genre/tag chips SHALL be available under the search bar while focus is on the search bar or the chips, above the bubble area (e.g., Rock, Pop, Anime, Jazz, Electronic, Hip-Hop)
- **AND** tapping a genre chip SHALL regenerate bubbles with artists from that genre via `ArtistService.ListTop` with the selected tag
- **AND** genre results SHALL be global (not country-filtered), because the top-artist listing does not accept a genre and a country together
- **AND** the active genre chip SHALL be visually highlighted

#### Scenario: Genre deselection reverts to regional results
- **WHEN** a genre chip is active
- **AND** the user taps the same genre chip again (deselection)
- **THEN** the system SHALL regenerate bubbles using `ArtistService.ListTop` with the detected country and no tag
- **AND** the system SHALL return to showing regional top artists

#### Scenario: Already-followed artists
- **WHEN** the bubble field is shown
- **THEN** no bubble SHALL represent an artist the fan already follows, as "Bubble pool deduplication" states
- **AND** a bubble SHALL leave the field as soon as its artist is followed

#### Scenario: Concert check after follow uses List RPC
- **WHEN** a user follows an artist from the Discovery page (bubble tap or search follow)
- **THEN** the page SHALL call `ConcertService.ListByArtist(artistId)` to check for existing upcoming concerts
- **AND** SHALL NOT call `SearchNewConcerts`
- **AND** if concerts exist, the page SHALL show a snack notification and count the artist as having a found concert for the onboarding progress row

#### Scenario: Concert check at page load uses List RPC
- **WHEN** the Discovery page loads and there are pre-seeded guest follows
- **THEN** the page SHALL call `ConcertService.ListByArtist(artistId)` for each followed artist
- **AND** SHALL NOT call `SearchNewConcerts`
- **AND** each artist that has stored concerts SHALL count as having a found concert for the onboarding progress row

### Requirement: Reset to Top 50 control
The Discovery tab SHALL provide a Reset control that returns the bubble field to the global Top 50 artists, independent of the user's followed artists. The control SHALL be an icon-only (refresh/reset) button in the trailing slot of the search bar, where it gives its place to the Clear control while the fan types a query (see "The search bar's trailing slot and the genre chips"). While a genre filter is active the control SHALL carry a small badge. The control SHALL expose an accessible label.

#### Scenario: Reset restores global Top 50
- **WHEN** the user activates the Reset control
- **THEN** the system SHALL replace the entire bubble pool with the global Top 50 artists fetched via `listTop(country, '', 50)`
- **AND** SHALL NOT use the follow-seeded similar-artist load path
- **AND** the followed artists SHALL be excluded from the displayed bubbles

#### Scenario: Reset clears active genre filter
- **WHEN** a genre chip is active and the user activates the Reset control
- **THEN** the system SHALL clear the active genre selection
- **AND** no genre chip SHALL remain in the active state after reset
- **AND** the Reset control's badge SHALL be gone

#### Scenario: Reset control stays visible while chips scroll
- **WHEN** the genre chips are open under the search bar and are scrolled horizontally
- **THEN** the Reset control SHALL remain visible in the trailing slot of the search bar
- **AND** the genre chips SHALL scroll within their own container under the bar, never overlapping or obscuring it

#### Scenario: Reset control sits in the search bar
- **WHEN** Discovery is shown with an empty query
- **THEN** the Reset control SHALL be shown in the trailing slot of the search bar, and no other control SHALL be shown in that slot

#### Scenario: A genre is active
- **WHEN** a genre filter is active and focus is on neither the search bar nor the chips
- **THEN** the Reset control SHALL carry its badge, so the fan can tell the bubbles are filtered while the genre chips are closed

#### Scenario: Reset control is accessible
- **WHEN** assistive technology inspects the Reset control
- **THEN** the control SHALL expose a descriptive accessible label
- **AND** SHALL be operable as a button

### Requirement: Search and genre filter available during onboarding
The search bar SHALL be visible and functional during onboarding, and the genre filter chips SHALL be available and functional (they open while focus is on the search bar or the chips), allowing users to find specific artists they already know.

#### Scenario: Onboarding user searches for an artist
- **WHEN** the user is in onboarding mode and types a query into the search bar
- **THEN** search results SHALL appear and the user SHALL be able to follow artists from the results
- **AND** the follow SHALL be kept the same way as a bubble-tap follow (on the device for a guest, on the server for a signed-in fan)

### Requirement: Onboarding progress row
While the fan is onboarding, the Discovery screen SHALL show a progress row directly under the search bar (the genre chips, while they are open, are drawn over it) that tells how close the fan's timetable is to ready. The row SHALL sit outside the bubble field, so it never overlaps a bubble or the orb. Its value SHALL be (followed artists without a found concert) / 5 + (followed artists with a found concert) / 3, capped at 1, where a concert is found for an artist when the catalog lookup after its follow returns at least one concert. Below 1 the row SHALL show the label 「タイムテーブル完成まで」, a bar filled to the value and the value in percent; the bar SHALL move to a new value with a short animation (none with a reduced-motion preference). At 1 the row SHALL become a button labelled 「完成しました！」 that opens the Timetable, with an icon of the finished timetable that invites the tap in place of an arrow; its accessible name also says where it leads (「タイムテーブルを見る」). The row SHALL expose its value to assistive technology as a progress value from 0 to 100 percent. The row SHALL be hidden in search mode, like the genre chips, and SHALL NOT be shown once onboarding is complete.

#### Scenario: Follow without a found concert
- **WHEN** an onboarding fan with no follows follows an artist whose catalog lookup returns no concert
- **THEN** the progress row shows 20 percent

#### Scenario: Follow with a found concert
- **WHEN** an onboarding fan with no follows follows an artist whose catalog lookup returns 2 concerts
- **THEN** the progress row first shows 20 percent after the follow, and 33 percent once the lookup returns

#### Scenario: Every follow advances the row
- **WHEN** an onboarding fan follows 2 artists with found concerts and then 1 artist without a found concert
- **THEN** the progress row moves from 67 percent to 87 percent

#### Scenario: Ready by follows alone
- **WHEN** an onboarding fan follows 5 artists and no lookup finds a concert
- **THEN** the progress row becomes the 「完成しました！」 button

#### Scenario: Ready by found concerts
- **WHEN** an onboarding fan follows 3 artists and each lookup finds at least one concert
- **THEN** the progress row becomes the 「完成しました！」 button

#### Scenario: Button opens the Timetable
- **WHEN** the fan taps the 「完成しました！」 button
- **THEN** the Timetable opens

#### Scenario: Already ready when Discovery opens
- **WHEN** an onboarding guest whose stored follows already reach a value of 1 opens Discovery
- **THEN** the button is shown as soon as the follows and their lookups are restored, without a further follow

#### Scenario: The row never overlaps the bubble field
- **WHEN** the progress row is shown on a 375 px wide screen
- **THEN** no bubble and no part of the orb is drawn under the row

#### Scenario: Search mode hides the row
- **WHEN** the fan types in the search bar
- **THEN** the progress row is hidden together with the genre chips, and returns when search mode ends

#### Scenario: Onboarding complete
- **WHEN** a fan whose onboarding is complete opens Discovery
- **THEN** no progress row is shown

#### Scenario: Screen reader
- **WHEN** assistive technology reads the progress row at 40 percent
- **THEN** it announces the label and a progress value of 40 percent

### Requirement: DNA Extraction UI Concept
The system SHALL provide a gamified artist discovery interface using a "DNA Extraction" metaphor with an interactive orb (glass sphere) UI that collects user preferences, with visual differentiation per artist and onboarding guidance.

#### Scenario: Initial bubble display with Discovery Orb
- **WHEN** a guest or a signed-in fan opens the Discovery screen
- **THEN** the system SHALL display up to 50 artist bubbles in the center area using physics-based animation, or up to 30 when the canvas is narrower than 390 px
- **AND** the system SHALL display a "Music Discovery Orb" (glass sphere UI) at the bottom of the screen
- **AND** the orb SHALL serve as a visual inventory for collected artists

#### Scenario: Per-artist bubble color differentiation
- **WHEN** artist bubbles are rendered
- **THEN** each bubble SHALL have a unique gradient color derived from the artist's name using a deterministic HSL-based algorithm
- **AND** the colors SHALL provide visual variety across the bubble field (not uniform purple)

#### Scenario: Onboarding guidance overlay
- **WHEN** the Discovery screen is displayed for the first time during onboarding
- **THEN** the page-help sheet for Discovery SHALL NOT open on its own
- **AND** the bubble-field guide moment SHALL guide the fan, as "The bubble field's guide moment" states
- **AND** the onboarding progress row SHALL be shown directly under the search bar

#### Scenario: Background visual depth
- **WHEN** the Artist Discovery screen is displayed
- **THEN** the background SHALL include subtle visual elements (e.g., particle field, starfield, or animated gradient) to create depth
- **AND** these elements SHALL NOT compete with the foreground bubbles and orb for attention

### Requirement: Small-screen bubble and orb density adaptation
On narrow canvases (width < 390px), the system SHALL limit the number of simultaneously rendered artist bubbles and constrain the Discovery Orb radius to prevent visual crowding and maintain readability of bubble labels.

#### Scenario: Bubble count is capped on narrow screens
- **WHEN** the Discovery canvas width is less than 390px
- **THEN** the number of artist bubbles simultaneously rendered in the physics layer SHALL NOT exceed 30
- **AND** this cap SHALL apply both on initial render and when the bubble set is reconciled after the user follows an artist
- **AND** bubble size SHALL remain unchanged to preserve label readability

#### Scenario: Bubble count is uncapped on wider screens
- **WHEN** the Discovery canvas width is 390px or greater
- **THEN** the number of artist bubbles simultaneously rendered SHALL follow the existing pool capacity (up to 50)

#### Scenario: Discovery Orb radius is constrained on narrow screens
- **WHEN** the Discovery canvas width is less than 390px
- **THEN** the Discovery Orb rendered radius SHALL NOT exceed 70px

#### Scenario: Discovery Orb radius follows follow-count on wider screens
- **WHEN** the Discovery canvas width is 390px or greater
- **THEN** the Discovery Orb radius SHALL follow the existing follow-count-driven stage escalation (up to 90px)

#### Scenario: Bubble area top edge fades gracefully
- **WHEN** artist bubbles are rendered near the top boundary of the Discovery canvas
- **THEN** the bubble area SHALL apply a fade-out at its top edge so that bubbles dissolve toward the search bar and the progress row rather than being hard-clipped at the boundary

#### Scenario: Discovery Orb grows from a fixed bottom baseline on narrow screens
- **WHEN** the Discovery canvas width is less than 390px
- **THEN** the Discovery Orb SHALL be anchored to a fixed baseline near the bottom of the canvas so its bottom stays at a constant offset from the canvas floor regardless of follow count
- **AND** as the user follows more artists the orb SHALL grow upward from that baseline rather than expanding around a fixed center
- **AND** the orb SHALL start from a small seed radius and remain unobtrusive at zero follows

#### Scenario: Bubble field fills toward the orb on narrow screens
- **WHEN** the Discovery canvas width is less than 390px
- **THEN** artist bubbles SHALL be distributed down the canvas toward the orb so that no large empty gap remains between the bubble cluster and the orb

#### Scenario: Bubble distribution is unchanged on wider screens
- **WHEN** the Discovery canvas width is 390px or greater
- **THEN** the existing bubble distribution SHALL be preserved

---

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
- **THEN** Discovery shows the artist bubbles and the search bar again, with the genre chips available under it as at rest
- **AND** the tile shows the bubbles large and the ticket as the corner badge, and its accessible name is 「ライブ」

#### Scenario: Reduced motion
- **WHEN** a fan with a reduced-motion preference taps the swap tile
- **THEN** the view and the icon change through a fade of at most 100 ms, and neither the tile's arrows nor the view turns

#### Scenario: Left-handed mode
- **WHEN** the fan has turned on left-handed mode
- **THEN** the swap tile sits to the left of the orb, mirrored

#### Scenario: A snack bar is open
- **WHEN** a snack bar opens on Discovery, for example after a follow that finds concerts
- **THEN** the snack bar sits above the swap tile, as "Snack bars sit above the bottom navigation and any banner" states, and the tile does not move
- **AND** the tile stays tappable

#### Scenario: Search mode
- **WHEN** the fan types in the search bar
- **THEN** the swap tile is hidden together with the genre chips, and returns when search mode ends

#### Scenario: The action menu is open
- **WHEN** the action menu action arc is open on Discovery
- **THEN** a tap on the swap tile only closes the arc, as for any page content under the arc's scrim

## ADDED Requirements

### Requirement: The search bar's trailing slot and the genre chips

The Discovery search bar SHALL hold one control in its trailing slot at a time: the Clear control while the query is not empty, and the Reset control otherwise. The genre chips SHALL NOT take a row of their own at rest: they open directly under the search bar, drawn over the progress row and the top of the bubble area without moving either, while focus is on the search bar or on one of the chips and the query is empty, and close when focus leaves both or the fan starts typing. Choosing a chip SHALL take focus off the search bar, close the chips and load the bubbles of that genre. Pressing Enter in the search bar, and the 2000 ms wait before a search is sent, are unchanged.

#### Scenario: At rest

- **WHEN** Discovery is opened
- **THEN** the search bar's trailing slot shows the Reset control, no genre chip is shown, and the bubble area starts under the search bar (or under the progress row while onboarding)

#### Scenario: Focus opens the chips

- **WHEN** the fan focuses the search bar while its query is empty
- **THEN** the genre chips open under the search bar
- **AND** the bubble field is not rebuilt

#### Scenario: Moving to a chip keeps the chips open

- **WHEN** the chips are open and the fan moves focus from the search bar's input to a chip, by Tab or by touch
- **THEN** the chips stay open and the chip can be chosen

#### Scenario: Typing swaps Reset for Clear

- **WHEN** the fan types the first character of a query
- **THEN** the Clear control takes the trailing slot in place of Reset, the genre chips close, and search mode begins

#### Scenario: Clearing restores Reset

- **WHEN** the fan clears the query
- **THEN** the Reset control takes the trailing slot again

#### Scenario: Choosing a chip

- **WHEN** the chips are open and the fan taps the "Rock" chip
- **THEN** focus leaves the search bar, the chips close, and the bubbles of Rock are loaded
- **AND** the Reset control shows its badge
