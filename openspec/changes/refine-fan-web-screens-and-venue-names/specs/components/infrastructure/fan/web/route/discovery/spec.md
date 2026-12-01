## MODIFIED Requirements

### Requirement: Artists view re-experience on Discovery tab
The system SHALL provide the onboarding Artists view as a reusable discovery experience on the Discovery tab, with a simplified grid layout. After following an artist, the Discovery page SHALL call `ConcertService.ListByArtist` to check for existing concerts and update the onboarding progress row. The page SHALL NOT call `SearchNewConcerts` directly.

#### Scenario: Default Artists view display
- **WHEN** the Discovery tab is opened
- **THEN** the system SHALL display the physics-based artist Artists view (same as onboarding)
- **AND** the Discovery Orb SHALL be displayed at the bottom
- **AND** tapping a bubble SHALL trigger the absorption animation and follow the artist (kept on the device for a guest, sent to the server for a signed-in fan)
- **AND** the page SHALL be laid out as the search bar, the onboarding progress row under it while onboarding, and the bubble area filling the rest, with no genre chip row until the search bar has focus (see "The search bar's trailing slot and the genre chips")

#### Scenario: Genre filtering
- **WHEN** the Artists view is displayed
- **THEN** genre/tag chips SHALL be available under the search bar while it has focus, above the bubble area (e.g., Rock, Pop, Anime, Jazz, Electronic, Hip-Hop)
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
- **WHEN** a genre filter is active and the search bar has no focus
- **THEN** the Reset control SHALL carry its badge, so the fan can tell the bubbles are filtered while the genre chips are closed

#### Scenario: Reset control is accessible
- **WHEN** assistive technology inspects the Reset control
- **THEN** the control SHALL expose a descriptive accessible label
- **AND** SHALL be operable as a button

### Requirement: Search and genre filter available during onboarding
The search bar SHALL be visible and functional during onboarding, and the genre filter chips SHALL be available and functional (they open while the search bar has focus), allowing users to find specific artists they already know.

#### Scenario: Onboarding user searches for an artist
- **WHEN** the user is in onboarding mode and types a query into the search bar
- **THEN** search results SHALL appear and the user SHALL be able to follow artists from the results
- **AND** the follow SHALL be kept the same way as a bubble-tap follow (on the device for a guest, on the server for a signed-in fan)

### Requirement: Onboarding progress row
While the fan is onboarding, the Discovery screen SHALL show a progress row directly under the search bar (and under the genre chips while they are open) that tells how close the fan's timetable is to ready. The row SHALL sit outside the bubble field, so it never overlaps a bubble or the orb. Its value SHALL be (followed artists without a found concert) / 5 + (followed artists with a found concert) / 3, capped at 1, where a concert is found for an artist when the catalog lookup after its follow returns at least one concert. Below 1 the row SHALL show the label 「タイムテーブル完成まで」, a bar filled to the value and the value in percent; the bar SHALL move to a new value with a short animation (none with a reduced-motion preference). At 1 the row SHALL become a button labelled 「完成しました！」 that opens the Timetable, with an icon of the finished timetable that invites the tap in place of an arrow; its accessible name also says where it leads (「タイムテーブルを見る」). The row SHALL expose its value to assistive technology as a progress value from 0 to 100 percent. The row SHALL be hidden in search mode, like the genre chips, and SHALL NOT be shown once onboarding is complete.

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

## ADDED Requirements

### Requirement: The search bar's trailing slot and the genre chips

The Discovery search bar SHALL hold one control in its trailing slot at a time: the Clear control while the query is not empty, and the Reset control otherwise. The genre chips SHALL NOT take a row of their own at rest: they open under the search bar while it has focus and its query is empty, and close when it loses focus or the fan starts typing. Choosing a chip SHALL take focus off the search bar, close the chips and load the bubbles of that genre. Pressing Enter in the search bar, and the 2000 ms wait before a search is sent, are unchanged.

#### Scenario: At rest

- **WHEN** Discovery is opened
- **THEN** the search bar's trailing slot shows the Reset control, no genre chip is shown, and the bubble area starts under the search bar (or under the progress row while onboarding)

#### Scenario: Focus opens the chips

- **WHEN** the fan focuses the search bar while its query is empty
- **THEN** the genre chips open under the search bar
- **AND** the bubble field is not rebuilt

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
