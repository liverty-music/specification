## RENAMED Requirements

- FROM: `### Requirement: Search and genre filter available during onboarding`
- TO: `### Requirement: Search available during onboarding`

## MODIFIED Requirements

### Requirement: Bubble field reset restores global top artists
The system SHALL provide a reset operation that discards the current bubble field and re-seeds it with the top artists, the artists `ArtistService.ListTop` returns for the fan's country (the artists with upcoming concerts there first), keeping pool state and physics state synchronized. The reset SHALL be independent of the user's followed artists and SHALL NOT use the follow-seeded similar-artist path.

#### Scenario: Reset replaces the pool with global top artists
- **WHEN** the reset operation is invoked
- **THEN** the system SHALL fetch the top artists for the user's country, up to 50 artists
- **AND** SHALL exclude followed artists from the result
- **AND** SHALL replace the entire pool with the deduplicated result capped at the 50-bubble limit

#### Scenario: Reset clears accumulated discovery state
- **WHEN** the reset operation is invoked after similar-artist bubbles have accumulated
- **THEN** the system SHALL clear the deduplication seen-sets and re-track only the newly seeded artists
- **AND** SHALL discard prior eviction history so the new field is a clean baseline

#### Scenario: Reset re-synchronizes physics state
- **WHEN** the reset operation completes
- **THEN** the canvas SHALL be reloaded so the rendered physics bodies match the new pool
- **AND** the pool count and physics body count SHALL be equal after reset completes

### Requirement: Bubble invariants are applied once at the field boundary
The invariants — exclude followed artists, deduplicate by name/id/mbid, and enforce the 50-bubble capacity — SHALL be applied exactly once, when the field owner produces or updates the field. Downstream consumers (router hooks, reset/search flows, the physics layer) SHALL NOT re-apply these invariants independently.

#### Scenario: Followed exclusion happens once
- **WHEN** the field is produced or updated from any source (initial load, cache re-entry, reset, similar top-up)
- **THEN** followed-artist exclusion SHALL be applied by the field owner as part of producing the field
- **AND** no consumer SHALL re-filter followed artists after the field is produced

#### Scenario: Capacity enforced once
- **WHEN** the field is produced or updated
- **THEN** the 50-bubble capacity SHALL be enforced by the field owner
- **AND** the physics layer SHALL receive a field already within capacity and SHALL NOT re-cap it

### Requirement: Search available during onboarding
The search bar SHALL be visible and functional during onboarding, allowing users to find specific artists they already know.

#### Scenario: Onboarding user searches for an artist
- **WHEN** the user is in onboarding mode and types a query into the search bar
- **THEN** search results SHALL appear and the user SHALL be able to follow artists from the results
- **AND** the follow SHALL be kept the same way as a bubble-tap follow (on the device for a guest, on the server for a signed-in fan)

### Requirement: Onboarding progress row
While the fan is onboarding, the Discovery screen SHALL show a progress row directly under the search bar that tells how close the fan's timetable is to ready. The row SHALL sit outside the bubble field, so it never overlaps a bubble or the orb. Its value SHALL be (followed artists without a found concert) / 5 + (followed artists with a found concert) / 3, capped at 1, where a concert is found for an artist when the catalog lookup after its follow returns at least one concert. Below 1 the row SHALL show the label 「タイムテーブル完成まで」, a bar filled to the value and the value in percent; the bar SHALL move to a new value with a short animation (none with a reduced-motion preference). At 1 the row SHALL become a button labelled 「完成しました！」 that opens the Timetable, with an icon of the finished timetable that invites the tap in place of an arrow; its accessible name also says where it leads (「タイムテーブルを見る」). The row SHALL expose its value to assistive technology as a progress value from 0 to 100 percent. The row SHALL be hidden in search mode and SHALL NOT be shown once onboarding is complete.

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
- **THEN** the progress row is hidden, and returns when search mode ends

#### Scenario: Onboarding complete
- **WHEN** a fan whose onboarding is complete opens Discovery
- **THEN** no progress row is shown

#### Scenario: Screen reader
- **WHEN** assistive technology reads the progress row at 40 percent
- **THEN** it announces the label and a progress value of 40 percent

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
- **THEN** the snack bar sits above the swap tile, as "Snack bars sit above the bottom navigation and any banner" states, and the tile does not move
- **AND** the tile stays tappable

#### Scenario: Search mode
- **WHEN** the fan types in the search bar
- **THEN** the swap tile is hidden, and returns when search mode ends

#### Scenario: The action menu is open
- **WHEN** the action menu action arc is open on Discovery
- **THEN** a tap on the swap tile only closes the arc, as for any page content under the arc's scrim

## REMOVED Requirements

### Requirement: Bubble pool deduplication

**Reason**: The genre filter is removed, so the scenario "Deduplication on genre reload" no longer holds.
**Migration**: "Bubble field deduplication".

### Requirement: Discovery page debounces search with stale response guard

**Reason**: The genre filter is removed, so the scenario "Genre tag toggle activates and deactivates" no longer holds.
**Migration**: "Discovery debounces search and discards stale responses".

### Requirement: Artists view re-experience on Discovery tab

**Reason**: The genre filter is removed, so the scenarios "Genre filtering" and "Genre deselection reverts to regional results" no longer hold.
**Migration**: "Artists view on the Discovery tab".

### Requirement: Reset to Top 50 control

**Reason**: The genre filter is removed, so the scenarios "Reset clears active genre filter", "Reset control stays visible while chips scroll" and "A genre is active" no longer hold; the control has no badge.
**Migration**: "Reset control in the search bar".

### Requirement: The search bar's trailing slot and the genre chips

**Reason**: The genre chips are removed, so the scenarios "Focus opens the chips", "Moving to a chip keeps the chips open" and "Choosing a chip" no longer hold.
**Migration**: "The search bar's trailing slot".

## ADDED Requirements

### Requirement: Bubble field deduplication
The system SHALL remove duplicate and already-followed artists from the bubble field. The followed artists SHALL be the fan's current follows at the moment the field is produced or updated.

#### Scenario: Deduplication on initial load (Step 2)
- **WHEN** the bubble field is populated from any source
- **THEN** the system SHALL remove artists that match any already-seen artist by name (case-insensitive), internal ID, or MBID
- **AND** the system SHALL remove artists the fan currently follows
- **AND** the system SHALL cap the field at a maximum of 50 bubbles

#### Scenario: Deduplication after tap refill (Step 5)
- **WHEN** similar artists are added to the field after a tap
- **THEN** the system SHALL apply the same deduplication rules as Step 2, against the fan's current follows
- **AND** already-seen artists from prior fetches SHALL be excluded

### Requirement: Discovery debounces search and discards stale responses
The Discovery screen SHALL send an artist search 2000 ms after the fan's last input in the search bar, or at once when the fan presses Enter (the keyboard's search key) there. An Enter that confirms an input method conversion SHALL NOT send a search. The screen SHALL search the query with leading and trailing white space removed, and SHALL NOT search an empty query or a query that is a single half-width Latin letter or digit; for such a single letter or digit it SHALL show neither results, nor loading, nor the no-results message. One query SHALL NOT be sent again while it is being answered or after it has been answered, until the query changes. A query whose search failed SHALL be sent again only when the fan presses Enter, until the query changes.

When the query changes, the fan clears it or the fan leaves Discovery, the screen SHALL cancel the search being answered, and nothing that search returns or fails with SHALL change the screen.

#### Scenario: Search is debounced
- **WHEN** the search query changes
- **THEN** no search request SHALL be sent until 2000 ms after the last change
- **AND** exactly one request SHALL be sent then

#### Scenario: Enter searches at once
- **WHEN** the fan presses Enter in the search bar 500 ms after typing a query
- **THEN** one search request SHALL be sent at once
- **AND** no second request SHALL be sent when 2000 ms have passed since the last input

#### Scenario: Enter on an answered query
- **WHEN** the fan presses Enter on a query that has already been answered
- **THEN** no search request SHALL be sent

#### Scenario: Enter that confirms a conversion
- **WHEN** the fan presses Enter to confirm a Japanese conversion in the search bar
- **THEN** no search request SHALL be sent at that moment

#### Scenario: Single letter or digit
- **WHEN** the query is `a` or `7` and 2000 ms pass or the fan presses Enter
- **THEN** no search request SHALL be sent
- **AND** neither results, loading nor the no-results message SHALL be shown

#### Scenario: Single non-Latin character
- **WHEN** the query is `嵐` and 2000 ms pass
- **THEN** a search request for `嵐` SHALL be sent

#### Scenario: Stale search response is discarded
- **WHEN** the search query changes again before a previous search responds
- **THEN** the previous search SHALL be cancelled
- **AND** its response SHALL be discarded

#### Scenario: Stale search fails after the newer one answered
- **WHEN** a newer search has shown its results and an earlier search then fails
- **THEN** the shown results SHALL stay
- **AND** no search-failure snack SHALL be shown

#### Scenario: Cleared or left while a search is outstanding
- **WHEN** the fan clears the query or leaves Discovery while a search is waiting to be sent or is being answered
- **THEN** no results and no search-failure snack SHALL appear for it

#### Scenario: Clear search restores Artists view
- **WHEN** the fan clears the search
- **THEN** the search query SHALL be emptied and the bubble canvas SHALL resume

### Requirement: Artists view on the Discovery tab
The system SHALL provide the onboarding Artists view as a reusable discovery experience on the Discovery tab, with a simplified grid layout. After following an artist, the Discovery page SHALL call `ConcertService.ListByArtist` to check for existing concerts and update the onboarding progress row. The page SHALL NOT call `SearchNewConcerts` directly.

#### Scenario: Default Artists view display
- **WHEN** the Discovery tab is opened
- **THEN** the system SHALL display the physics-based artist Artists view (same as onboarding)
- **AND** the Discovery Orb SHALL be displayed at the bottom
- **AND** tapping a bubble SHALL trigger the absorption animation and follow the artist (kept on the device for a guest, sent to the server for a signed-in fan)
- **AND** the page SHALL be laid out as the search bar, the onboarding progress row under it while onboarding, and the bubble area filling the rest, with no genre filter

#### Scenario: Already-followed artists
- **WHEN** the bubble field is shown
- **THEN** no bubble SHALL represent an artist the fan already follows, as "Bubble field deduplication" states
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

### Requirement: Reset control in the search bar
The Discovery tab SHALL provide a Reset control that returns the bubble field to the top artists for the fan's country (see "Bubble field reset restores global top artists"), independent of the user's followed artists. The control SHALL be an icon-only (refresh/reset) button in the trailing slot of the search bar, where it gives its place to the Clear control while the fan types a query (see "The search bar's trailing slot"). The control SHALL expose an accessible label.

#### Scenario: Reset restores global Top 50
- **WHEN** the user activates the Reset control
- **THEN** the system SHALL replace the entire bubble pool with the top artists fetched via `ArtistService.ListTop(country, '', 50)`
- **AND** SHALL NOT use the follow-seeded similar-artist path
- **AND** the followed artists SHALL be excluded from the displayed bubbles

#### Scenario: Reset control sits in the search bar
- **WHEN** Discovery is shown with an empty query
- **THEN** the Reset control SHALL be shown in the trailing slot of the search bar, with no badge, and no other control SHALL be shown in that slot

#### Scenario: Reset control is accessible
- **WHEN** assistive technology inspects the Reset control
- **THEN** the control SHALL expose a descriptive accessible label
- **AND** SHALL be operable as a button

### Requirement: The search bar's trailing slot

The Discovery search bar SHALL hold one control in its trailing slot at a time: the Clear control while the query is not empty, and the Reset control otherwise. Focusing the search bar SHALL open nothing under it. Pressing Enter in the search bar, and the 2000 ms wait before a search is sent, are unchanged.

#### Scenario: At rest

- **WHEN** Discovery is opened
- **THEN** the search bar's trailing slot shows the Reset control, and the bubble area starts under the search bar (or under the progress row while onboarding)

#### Scenario: Focus opens nothing

- **WHEN** the fan focuses the search bar while its query is empty
- **THEN** nothing opens under the search bar and the bubble field is not rebuilt

#### Scenario: Typing swaps Reset for Clear

- **WHEN** the fan types the first character of a query
- **THEN** the Clear control takes the trailing slot in place of Reset, and search mode begins

#### Scenario: Clearing restores Reset

- **WHEN** the fan clears the query
- **THEN** the Reset control takes the trailing slot again
