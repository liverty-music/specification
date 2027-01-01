# My Artists

## Purpose

Displays and manages the artists a user follows, letting them adjust each artist's hype level with an inline dot slider in the list view or by moving the artist between tiers in the Tier view, remove artists via an accessible edit mode with undo, and share the tier list as an image.

## Requirements

### Requirement: Edit-mode controls are accessible

The Edit toggle and the per-row remove controls SHALL be operable and understandable by assistive technology and keyboard users. The Edit toggle SHALL expose its pressed/active state, and each remove control SHALL have an accessible name identifying the artist it removes.

#### Scenario: Edit toggle exposes pressed state

- **WHEN** the Edit toggle is rendered
- **THEN** it SHALL be a real button operable by keyboard (Enter/Space)
- **AND** it SHALL expose its active state to assistive technology (e.g., `aria-pressed`)

#### Scenario: Remove control has an accessible name

- **WHEN** a per-row remove (−) control is shown in edit mode
- **THEN** it SHALL have an accessible name that identifies the artist to be unfollowed (e.g., "Unfollow {artist name}")
- **AND** it SHALL be operable by keyboard

### Requirement: Remove control unfollows immediately with Undo

Tapping the per-row remove (−) control in edit mode SHALL unfollow that artist immediately using the existing optimistic-removal flow, without a separate confirmation sheet, and SHALL surface an Undo affordance so the action is recoverable. Unfollow SHALL route through the existing follow-store flow (guest localStorage write or authenticated RPC) unchanged.

#### Scenario: Remove unfollows immediately

- **WHEN** the user taps the remove (−) control for an artist row in edit mode
- **THEN** the artist SHALL be removed from the list optimistically
- **AND** the unfollow SHALL be committed via the existing follow-store flow

#### Scenario: Undo restores the artist

- **WHEN** an unfollow has just been triggered via the remove control
- **AND** the user activates the Undo affordance before it expires
- **THEN** the artist SHALL be restored to the list
- **AND** the pending unfollow SHALL NOT be committed (or SHALL be reversed) consistent with the existing undo behavior

#### Scenario: Unfollow blocked during onboarding

- **WHEN** the user is still in onboarding (`OnboardingService.isOnboarding` is `true`)
- **AND** the user taps a remove control
- **THEN** the unfollow SHALL NOT execute, preserving the existing onboarding guard

### Requirement: Followed artists and their hype levels

My Artists SHALL list the fan's followed artists, each with its hype level active on the hype control, and SHALL show the empty state, with a way to discover artists, when the fan follows none. A newly followed artist SHALL show Nearby active. When a signed-in fan picks a hype level, it SHALL show at once; when saving fails and one retry also fails, the previous level SHALL show again and a message SHALL say the change failed.

#### Scenario: Newly followed artist

- **WHEN** a fan opens My Artists right after following an artist
- **THEN** the artist is listed with Nearby active

#### Scenario: No followed artists

- **WHEN** a fan who follows no artist opens My Artists
- **THEN** the empty state is shown

#### Scenario: Hype change fails

- **WHEN** a signed-in fan picks Away for an artist at Home and saving fails twice
- **THEN** the artist shows Home again and a message says the change failed

### Requirement: Hype header legend stays above the scrolling list

The My Artists list view SHALL display a header row showing hype tier icons and labels above the artist rows. The list SHALL scroll as one: what opens it above the header (the prompt card) scrolls away, and the header SHALL then stay at the top of the list, with no row drawn over it, except during a removed row's exit animation in a browser without nested view-transition groups. The header SHALL remain the column header of the artist table for assistive technology.

#### Scenario: Header renders with 4 columns

- **WHEN** the My Artists page renders in list view
- **THEN** the system SHALL display a header row below the page title
- **AND** the header SHALL contain 4 equally-spaced columns: 👀 Watch, 🔥 Home, 🔥🔥 Nearby, 🔥🔥🔥 Away, the same in every language
- **AND** each column SHALL vertically align with the corresponding dot stop on the artist rows

#### Scenario: Header column alignment matches artist row dot positions

- **WHEN** the header and any artist row are visible simultaneously, on a 320 px, a 375 px or a 768 px wide screen
- **THEN** the center of each header label SHALL be horizontally aligned, within 1 px, with the center of the corresponding dot in the artist row

#### Scenario: Header remains visible during scroll

- **WHEN** the user scrolls the artist list by 300 px on a 375 × 600 px screen with 40 followed artists
- **THEN** the header SHALL stay at the same position it had before the scroll
- **AND** every header label SHALL be fully visible, with no part of a row, a dot or a track line drawn over it

#### Scenario: Header takes the top once the card has scrolled away

- **WHEN** a guest with the sign-up card scrolls a long artist list
- **THEN** the card moves out of view above the header
- **AND** the header stops at the top of the list and the rows pass under it

#### Scenario: Header stays clear while a row animates out

- **WHEN** the fan removes an artist in edit mode while the list is scrolled, in a browser that supports nested view-transition groups (`view-transition-group`, CSS View Transitions 2)
- **THEN** the row's exit animation SHALL NOT draw over the header
- **WHEN** the browser does NOT support nested view-transition groups
- **THEN** rows scrolled under the header MAY be drawn over it until the exit animation ends (the flat groups of the prior behavior); once it has ended, nothing SHALL be drawn over the header

#### Scenario: Table semantics are kept

- **WHEN** a screen reader reads the artist list
- **THEN** it SHALL announce a table whose column headers are the four hype labels and whose row headers are the artist names

### Requirement: Animated list enter and exit

Content and following lists SHALL animate item insertion and removal (enter/exit) rather than swapping the
DOM instantly, using discrete-transition primitives with a reduced-motion fallback that lands the end state.

#### Scenario: Unfollow animates the item out

- **WHEN** a user removes an item from a list (e.g. unfollows an artist)
- **THEN** the item animates out before removal rather than disappearing instantly

#### Scenario: New item animates in

- **WHEN** an item is added to a rendered list
- **THEN** it animates in (enter transition) rather than appearing abruptly

#### Scenario: Reduced motion lands end state

- **WHEN** `prefers-reduced-motion: reduce` is set
- **THEN** list changes apply without transition, arriving directly at the final state

### Requirement: My Artists page help content documents all available gestures

The My Artists page help content SHALL explain how to unfollow an artist via edit mode. The help text SHALL say that choosing "編集" / "Edit" in the action menu at the bottom centre (the action menu in the bottom navigation bar) reveals a per-row remove control that unfollows immediately (with Undo). The help content SHALL NOT reference a long-press-to-unfollow gesture or an Edit control in the page header. The exact help copy is stated by the page help surface ("Page-specific Help Content").

#### Scenario: Help text visible to touch device users

- **WHEN** the user opens the My Artists page help (on any device, including touch)
- **THEN** help content explains that choosing Edit in the action menu at the bottom centre reveals a per-row remove control to unfollow an artist
- **AND** the help content does not mention a long-press unfollow gesture or a header Edit control

#### Scenario: Help text available in all supported locales

- **WHEN** the app is displayed in any supported locale (Japanese, English)
- **THEN** the edit-mode unfollow help text is translated and rendered correctly

### Requirement: Each artist has a stable color

Each artist in My Artists SHALL be shown in the artist's colours (design-tokens "Artist colours"), which are derived from the artist's name alone, so the same artist always appears in the same colours, on the list view's 🔥 dots, in the Tier view and in the tier list image alike, and different artists appear in different hues.

#### Scenario: Same artist, same color
- **WHEN** the same artist is shown twice, in the same session or a later one
- **THEN** both show the identical color

#### Scenario: Different artists, different hues
- **WHEN** two artists with different names are shown
- **THEN** their colors have different hues

#### Scenario: Artist with an empty name
- **WHEN** an artist's name is empty
- **THEN** the artist is still shown in a valid color

#### Scenario: One artist, one colour across views
- **WHEN** a fan sees Vaundy's 🔥 dots on the list view, its card in the Tier view and its concert card on the Timetable
- **THEN** all three use the same artist colours

### Requirement: Edit in the action launcher reveals per-row remove controls

The My Artists page SHALL offer an "編集" / "Edit" action in its action menu whenever at least one followed artist is listed. Choosing it on the list view SHALL put the list into edit mode and close the launcher; in edit mode each artist row SHALL display a remove (−) control as a single-tap, single-pointer affordance available on all pointer types (touch and mouse), in place of the row's hype controls, and a "完了" / "Done" bar SHALL be shown in the list.

#### Scenario: Entering edit mode reveals remove controls

- **WHEN** the user chooses Edit in the action menu on the list view of the My Artists page
- **THEN** every artist row displays a remove (−) control in place of its hype controls
- **AND** the Done bar is shown and the launcher closes
- **AND** the action menu is not shown until the user presses Done

#### Scenario: Default (non-editing) list shows no persistent per-row unfollow control

- **WHEN** the My Artists page loads and edit mode is NOT active
- **THEN** no persistent per-row unfollow control is shown on any pointer type, keeping the default list uncluttered
- **AND** unfollow is reachable only after entering edit mode on the list view

#### Scenario: Edit offered in the action launcher

- **WHEN** the My Artists page renders with at least one followed artist, on the list view or the Tier view
- **THEN** the action menu offers Edit, then Help, then Settings
- **AND** the page header holds no Edit control

#### Scenario: Edit hidden when there is nothing to edit

- **WHEN** the My Artists page is loading, OR has zero followed artists (empty state)
- **THEN** Edit is not offered
- **AND** Help is still offered in the launcher

### Requirement: What edit mode hides and how it ends

Choosing Edit on the Tier view SHALL enter the Tier view's edit mode ("Edit mode in the Tier view") and close the launcher. While either view is in edit mode the action menu SHALL NOT be shown, so neither Edit nor the Settings item of the tab pages is offered; it SHALL be shown again when edit mode ends. Pressing Done SHALL leave edit mode and hide the list's remove controls.

#### Scenario: Leaving edit mode hides remove controls

- **WHEN** the user presses Done while the list view is in edit mode
- **THEN** the remove controls are no longer displayed
- **AND** the list returns to its default presentation with hype controls

#### Scenario: Edit mode exits when the last artist is removed

- **WHEN** the user is in edit mode on the list view and removes the last remaining artist
- **THEN** the list transitions to the empty state
- **AND** edit mode is exited

#### Scenario: Edit mode is not persisted across navigation

- **WHEN** the user leaves the My Artists page while in edit mode and later returns
- **THEN** the page opens in the default (non-editing) state

### Requirement: Edit mode needs no gesture

Edit mode SHALL NOT depend on any path-based or timed gesture (no swipe, no long-press) to be entered or left, satisfying single-pointer operability (WCAG 2.5.1).

#### Scenario: Remove control is available on all pointer types

- **WHEN** the My Artists page is viewed on a touch device OR a mouse device
- **AND** the list view is in edit mode
- **THEN** the per-row remove (−) control is visible and operable with a single tap or click
- **AND** no interaction requires a long-press or swipe gesture

### Requirement: A hype change says where new concerts are pushed

When a hype level change made with the 🔥 dots on the list view applies for a signed-in fan, My Artists SHALL show one snack that says which new concerts of the artist will reach the fan by push. A guest SHALL see no hype snack: the sign-up card is the guest's one prompt to sign up (global/prompt-card "One sign-up prompt on a screen"). A move in the Tier view shows no snack ("Moving an artist in the Tier view"). A change whose save fails SHALL show the failure message and no hype snack.

#### Scenario: Guest picks Home

- **WHEN** a guest sets ヨルシカ to Home with the 🔥 dots
- **THEN** the change applies and no snack appears, and the sign-up card stays the only prompt to sign up

#### Scenario: Save fails

- **WHEN** a signed-in fan changes a hype level and saving fails twice
- **THEN** the failure message is shown and no hype snack is shown

### Requirement: Only the latest hype snack of an artist stays

Several changes to the same artist's hype level in a row SHALL leave only the latest hype snack for that artist on screen.

#### Scenario: Quick changes to one artist

- **WHEN** a signed-in fan with push on sets ヨルシカ to Home and then to Away within a second, and both levels are picked for the first time
- **THEN** only the snack for Away remains on screen

### Requirement: The place words of a hype snack

A hype snack SHALL name the concerts in place words: 「全て」 for Away, the fan's home prefecture's short name (for example 「東京」) for Home, and that name followed by 「周辺」 (for example 「東京周辺」) for Nearby; with no home area, 「HOMEエリア」 takes the place of the prefecture name.

#### Scenario: No home area

- **WHEN** a signed-in fan with no home area and push off sets ヨルシカ to Home
- **THEN** a snack reads 「ヨルシカのHOMEエリアの新着ライブをプッシュ通知で受け取ろう🔔」 with the push offer as its action

### Requirement: The text of a hype snack

A hype snack SHALL read, on one line when it fits, with equivalent texts in the English locale:

| when | snack | action |
|---|---|---|
| push is on for this browser, Home, Nearby or Away | 「{{name}}の{{places}}の新着ライブをプッシュ通知します🔔」 | none |
| push is on for this browser, Watch | 「{{name}}の新着ライブはプッシュ通知しません」 | none |
| push is off for this browser, Home, Nearby or Away | 「{{name}}の{{places}}の新着ライブをプッシュ通知で受け取ろう🔔」 | the push offer (stated by the notification prompt surface) |

#### Scenario: Nearby with push off

- **WHEN** a signed-in fan with home JP-13 whose notification permission is undecided sets Vaundy to Nearby, for the second time that day
- **THEN** a snack reads 「Vaundyの東京周辺の新着ライブをプッシュ通知で受け取ろう🔔」 with the push offer as its action

#### Scenario: Watch for the first time

- **WHEN** a signed-in fan whose browser receives push sets King Gnu to Watch for the first time on this device
- **THEN** a snack reads 「King Gnuの新着ライブはプッシュ通知しません」

### Requirement: A hype snack appears once per level while push is on

Push is on for this browser when the fan allowed notifications and this browser is registered for push. When push is on, the hype snack for a level SHALL appear only the first time the fan picks that level on this device; later picks of the same level show no snack. When push is off, the snack SHALL appear on every change, except that Watch shows no snack then.

#### Scenario: First pick of Away with push on

- **WHEN** a signed-in fan with home JP-13 whose browser receives push sets ヨルシカ to Away for the first time on this device
- **THEN** a snack reads 「ヨルシカの全ての新着ライブをプッシュ通知します🔔」

#### Scenario: Second pick of the same level

- **WHEN** that fan later sets YOASOBI to Away
- **THEN** the change applies and no snack appears

### Requirement: The screen's address

My Artists SHALL be served at `/my-artists`, with `view=tier` for the Tier view ("My Artists has a list view and a Tier view").

#### Scenario: The screen's address
- **WHEN** a fan taps the My Artists tab and My Artists opens on the list view
- **THEN** the address bar shows `/my-artists`

#### Scenario: Link to the Tier view
- **WHEN** a fan opens `/my-artists?view=tier`
- **THEN** My Artists shows the Tier view

### Requirement: Edit mode and the list's edits are animated

Entering and leaving edit mode, removing an artist and restoring it with "undo" SHALL each run as one View Transition on the artists' rows and the Done bar, so a row fades out or in, the rows around it move to their places, the dots and the remove button cross-fade, and the Done bar fades in and out, instead of changing in one frame. The header and the bottom navigation SHALL NOT dip in opacity during it. In a browser without View Transitions, and under reduced motion, the edit is made at once.

#### Scenario: Undo restores a row without a jump

- **WHEN** the fan presses "undo" after removing an artist
- **THEN** the artist's row fades in at its old place while the rows below move down to make room
- **AND** edit mode is back on, as before

#### Scenario: Entering edit mode

- **WHEN** the fan enters edit mode
- **THEN** each row's dots cross-fade to its remove button and the Done bar fades in

### Requirement: A card shows the remaining follows when 3 or fewer remain

For a signed-in fan, My Artists SHALL show a card above the list only when the fan can follow 3 or fewer more artists under their plan. The card SHALL say 「あと{n}組フォローできるよ」, or 「フォローできる上限に達しました」 when none remain; name the plan (as the follow-limit sheet does) and its limit, 「{plan}は{limit}組まで」; show the number remaining and the share in use on a ring; and offer 「プランを見る」, which opens the Plan screen. At the limit of a plan that has a bigger one it SHALL add 「もっとフォローしたいときは、プランを確認してください。」.

#### Scenario: Two remaining

- **WHEN** a LIVE HOUSE fan who follows 28 artists opens My Artists
- **THEN** a card says あと2組フォローできるよ and offers プランを見る

#### Scenario: Plenty remaining

- **WHEN** a HALL fan who follows 30 artists opens My Artists
- **THEN** no card is shown

#### Scenario: None remaining

- **WHEN** a LIVE HOUSE fan who follows 30 artists opens My Artists
- **THEN** a card says フォローできる上限に達しました and 無料の LIVE HOUSE プランは30組まで, and offers プランを見る

#### Scenario: Card opens the Plan screen

- **WHEN** the fan taps プランを見る
- **THEN** the Plan screen opens

### Requirement: The swap turns the whole view

When the fan switches between the list and the Tier view with the swap tile, the view SHALL turn over as one piece: no row or artist SHALL be animated on its own while it turns. The swap tile SHALL stay where it is.

#### Scenario: Nothing leaves the turning view
- **WHEN** the fan taps the swap tile, on either view
- **THEN** every row and artist turns with the view, none drawn flat over it

### Requirement: My Artists has a list view and a Tier view

My Artists SHALL offer two views of the same followed artists: the list view, where each row has the 🔥 dots, and the Tier view (see "The Tier view"). A swap tile SHALL switch between them, for guests and signed-in fans alike. Its accessible name SHALL name the view a tap leads to: 「Tier 表」 on the list view and 「リスト」 on the Tier view (English: "Tier list" and "List").

#### Scenario: Switching views
- **WHEN** a fan on the list view taps the swap tile
- **THEN** My Artists shows the Tier view and the address becomes `/my-artists?view=tier`
- **AND** going back leaves My Artists as it would have without the switch

### Requirement: The swap tile of My Artists matches Discovery's

My Artists' swap tile SHALL have the same position and size on the screen as Discovery's (route/discovery "The swap tile sits on the dominant-hand side of the orb"), mirrored in left-handed mode, and SHALL follow it in look and motion: two arrows in a loop, the glyph of the view on screen large and the other's as a small badge, no text label, the same motion and reduced-motion fade. The list view's glyph SHALL be three stacked lines and the Tier view's three stacked bars of falling length.

#### Scenario: One position on both screens
- **WHEN** a signed-in fan looks at the swap tile on Discovery and then on My Artists
- **THEN** the tile is at the same place on the screen and has the same size

### Requirement: The address and the last view decide which view opens

The address SHALL be `/my-artists?view=tier` on the Tier view and `/my-artists` on the list view; switching SHALL rewrite it without adding a history entry. Without `view=tier` in the address, My Artists SHALL open on the view the fan used last on the same device, and on the list view when the device keeps nothing.

#### Scenario: The last view is remembered
- **WHEN** a fan leaves My Artists on the Tier view and later opens My Artists from the bottom navigation
- **THEN** My Artists shows the Tier view

#### Scenario: The device keeps nothing
- **WHEN** the device's storage is unavailable and the fan opens `/my-artists`
- **THEN** My Artists shows the list view

### Requirement: Edit keeps the view on screen

Choosing Edit in the action menu SHALL enter the edit mode of the view on screen, without switching views.

#### Scenario: Edit from the Tier view
- **WHEN** a fan on the Tier view chooses Edit in the action menu
- **THEN** My Artists still shows the Tier view, in edit mode, and the address stays `/my-artists?view=tier`

### Requirement: The Tier view

The Tier view SHALL show the tier list image's title above four rows, top to bottom: AWAY, NEARBY and HOME, each holding the followed artists at that hype level, and 「画像に載せない」, below them, holding the artists the fan keeps off the tier list image and every artist at Watch. Each row SHALL be headed by a band across its full width that names it, coloured by level for AWAY, NEARBY and HOME.

#### Scenario: Rows follow the hype levels
- **WHEN** a fan with Vaundy at Away, King Gnu at Nearby, sumika at Home and Ado at Watch opens the Tier view
- **THEN** Vaundy is under AWAY, King Gnu under NEARBY, sumika under HOME, and Ado under 「画像に載せない」 with its level Watch

#### Scenario: Right after following
- **WHEN** a guest who has just followed 6 artists opens the Tier view
- **THEN** all 6 are under NEARBY, and AWAY and HOME show empty drop areas

### Requirement: What the bands of the Tier view say

Each of the Tier view's three level bands SHALL state, beside the name, which concerts reach the fan by push at that level, in the words of the help's tier table: AWAY 「全てのライブを通知」, NEARBY 「近くのライブも通知」, HOME 「HOMEエリアのライブを通知」. The band of 「画像に載せない」 SHALL hold its name only: the name says what the row does, and a first-time visitor cannot read a note about hype there. Its English label SHALL be 「Keep off the image」. The English locale SHALL show an equivalent of every text of the Tier view.

#### Scenario: The kept-off row has one label
- **WHEN** a fan opens the Tier view
- **THEN** the last row's band reads 「画像に載せない」 and nothing else, and no row says 「Hype はそのまま」

### Requirement: The cards of the Tier view

Each artist in the Tier view SHALL be a card filled with the artist's colours and showing its name in white with the halo of design-tokens "Artist colours"; a card in 「画像に載せない」 SHALL also show its hype level. A card SHALL be as wide as its name needs and no wider than its row; a name wider than the row SHALL be cut with 「…」. Every card SHALL be the same height and at least 48 × 48 px.

#### Scenario: A lone card is not stretched
- **WHEN** HOME holds only Ado
- **THEN** Ado's card is as wide as its name needs and the rest of the line stays empty

#### Scenario: A very long name
- **WHEN** an artist's name is wider than its row
- **THEN** its card is as wide as the row and the name ends in 「…」

### Requirement: The cards of a Tier view row follow the list view's order

The cards of a Tier view row SHALL be placed from the left in the order the list view shows the artists, and SHALL continue on the next line when the next card does not fit. A row with no artist SHALL keep the height of one line of cards, and SHALL show an empty drop area with 「ここにドロップ」 only in edit mode.

#### Scenario: Cards follow their names
- **WHEN** NEARBY holds Ado, ずっと真夜中でいいのに。 and Eve on a 360 px wide screen
- **THEN** the card of ずっと真夜中でいいのに。 is wider than those of Ado and Eve, all three are the same height, and they keep the list view's order

#### Scenario: A row of 30 artists is shorter
- **WHEN** a fan has 30 artists under NEARBY with names of 2 to 12 characters on a 360 px wide screen
- **THEN** NEARBY is shorter than the 890 px that 30 cards in two columns needed

### Requirement: The Tier view fills the screen

When the Tier view's rows together are shorter than the screen, AWAY, NEARBY and HOME SHALL each grow by the same share of the room that is left, so that the rows and the share button below them fill the screen instead of leaving a blank; 「画像に載せない」 keeps its own height. Under the rows SHALL be the button that shares the tier list ("My Artists offers the tier list image"). The view SHALL scroll when its content is taller than the screen.

#### Scenario: A few artists fill the screen
- **WHEN** a fan with three artists, all under NEARBY, opens the Tier view on a 375 × 812 px screen
- **THEN** AWAY and HOME, which are empty, are of equal height and taller than their bands alone, and the share button is in the lower part of the screen, with no blank page under the rows

### Requirement: Moving an artist in the Tier view

In the Tier view's edit mode ("Edit mode in the Tier view"), the fan SHALL move an artist to another row by dragging it onto the row, or by tapping it and then tapping the row, so that no move needs a dragging movement (WCAG 2.5.7); while the artist is moved, the rows are drop targets ("Rows become drop targets while an artist is moved"). Outside edit mode no artist SHALL be moved. A move SHALL show no hype snack, because the row already says what the level does.

#### Scenario: Move to AWAY by tapping
- **WHEN** a guest in edit mode taps Vaundy under NEARBY and then taps the AWAY row
- **THEN** Vaundy is under AWAY, its hype level is Away and set by the fan, and no snack appears

#### Scenario: An empty row names a drop only in edit mode
- **WHEN** a fan opens the Tier view with no artist under 「画像に載せない」 and then chooses Edit
- **THEN** the empty row shows only its band before Edit, and shows 「ここにドロップ」 once the Tier view is in edit mode

### Requirement: When a drag lifts a card of the Tier view

In the Tier view's edit mode a drag with a mouse or a pen SHALL start as soon as the card moves. A finger SHALL lift a card once it has rested on it for 200 ms and has moved less than 6 px; from then on the card follows the finger and the view does not scroll. A swipe with a finger that moves before those 200 ms are over scrolls the view and lifts nothing, so that a view full of cards stays scrollable.

#### Scenario: Move with no long press
- **WHEN** a fan on a phone in edit mode rests a finger on a card under NEARBY for 200 ms, moving less than 6 px, and then moves it onto the AWAY row
- **THEN** the card is lifted when the 200 ms are over, follows the finger without the view scrolling, and the artist is under AWAY when the finger is lifted

#### Scenario: Swiping over cards in edit mode scrolls
- **WHEN** a fan on a phone in edit mode starts a swipe on a card at once, with 30 or more artists under NEARBY
- **THEN** the view scrolls and no card is lifted

### Requirement: A move leaves the Tier view's scroll position alone

After a move in the Tier view takes effect, and after a drag or selection ends with no move, the view SHALL be at the scroll position it had before the move began; it SHALL NOT scroll to the artist's new row.

#### Scenario: A move leaves the view where it was
- **WHEN** a fan in edit mode scrolled to the middle of NEARBY moves an artist to AWAY
- **THEN** the artist is under AWAY and the view is at the scroll position it had

### Requirement: A tapped artist stays selected until its move ends

An artist tapped in the Tier view's edit mode SHALL stay selected, visibly and for assistive technology, until it is moved, tapped again, another artist is tapped or edit mode ends.

#### Scenario: Selection ends with edit mode
- **WHEN** a fan in edit mode taps Vaundy and then presses Done
- **THEN** no artist is selected and Vaundy stays in its row

### Requirement: What a move in the Tier view changes

A move in the Tier view SHALL take effect as follows:

| From | To | Effect |
|---|---|---|
| AWAY, NEARBY or HOME | another of these rows | the artist's hype level becomes that row's level, set by the fan, saved as one made with the 🔥 dots |
| AWAY, NEARBY or HOME | 「画像に載せない」 | the artist is kept off the tier list image; the hype level does not change |
| 「画像に載せない」 | AWAY, NEARBY or HOME | the artist is no longer kept off the image, and its hype level becomes that row's level, set by the fan |

#### Scenario: Bring a Watch artist onto the image
- **WHEN** a fan in edit mode moves Ado, at Watch, from 「画像に載せない」 to HOME
- **THEN** Ado is under HOME and its hype level is Home

### Requirement: A move that cannot be saved goes back

A move in the Tier view whose hype save fails SHALL put the artist back in its row and show the failure message.

#### Scenario: Save fails
- **WHEN** a signed-in fan in edit mode moves an artist to AWAY and saving fails twice
- **THEN** the artist returns to its previous row and the failure message is shown

### Requirement: The artists kept off the image are kept on the device

Which artists are kept off the tier list image SHALL be kept on the device, for a guest and for a signed-in fan alike, and SHALL survive sign-up on the same device; unfollowing an artist SHALL forget it.

#### Scenario: Keep an artist off the image
- **WHEN** a signed-in fan in edit mode drags King Gnu from NEARBY onto 「画像に載せない」
- **THEN** King Gnu is under 「画像に載せない」 with its level Nearby, its hype level is unchanged, and the tier list image no longer shows it

### Requirement: The Tier view's guide moment

When the Tier view opens and no followed artist has a hype level set by the fan, My Artists SHALL show the guide moment `myArtists.tier` (global/guide-moment), for a guest and a signed-in fan alike, with the line 「遠征してでも会いたいアーティストは AWAY へ！」 (EN "Artists you'd travel to see go in AWAY!"). The moment SHALL put the Tier view in edit mode, so that the fan can move at once.

#### Scenario: A fan who set a level before
- **WHEN** a signed-in fan who once set an artist to Away opens the Tier view on a new device
- **THEN** the moment does not appear and the Tier view opens outside edit mode

### Requirement: The Tier view's guide moment shows a move to AWAY

The lit area of the Tier view's guide moment SHALL run from the AWAY row down to the row that holds the artist to move: NEARBY, or HOME when NEARBY is empty. Once the line has appeared, a finger SHALL show that artist's card being lifted, the rows turning into drop targets and the card being carried to AWAY, repeatedly; the demonstration SHALL change no hype level, and with a reduced-motion preference it SHALL NOT be shown.

#### Scenario: First visit to the Tier view
- **WHEN** a guest whose 5 follows are all at the default Nearby opens the Tier view for the first time
- **THEN** the Tier view is in edit mode, the screen is dimmed except the AWAY and NEARBY rows, 「遠征してでも会いたいアーティストは AWAY へ！」 is shown, and a finger lifts the card, the rows turn into drop targets, and the finger carries the card to AWAY
- **WHEN** the guest moves that artist to AWAY
- **THEN** the moment ends, edit mode ends, and the button 「この Tier 表を Share」 is shown

### Requirement: The Tier view's guide moment lights every drop target

While the rows are drop targets, the lit area of the Tier view's guide moment SHALL cover all four of them, so that a tap or a drop on any row is a use of the moment's target and none is a tap on the dimmed area.

#### Scenario: First move to a row below the artist
- **WHEN** the moment is shown for an artist under NEARBY and the guest drags the card onto 「画像に載せない」
- **THEN** the artist is under 「画像に載せない」, the moment ends and counts as used, edit mode ends, and the button 「この Tier 表を Share」 is shown

### Requirement: How the Tier view's guide moment ends

The fan's first move SHALL end the Tier view's guide moment, count as using it, and end the edit mode the moment opened, so that the Share button is shown at once. Pressing Done while the moment is shown SHALL end the moment and edit mode together.

#### Scenario: Sharing without moving
- **WHEN** the moment is shown and the guest presses Done
- **THEN** the moment ends, edit mode ends, and the button 「この Tier 表を Share」 is shown
- **WHEN** the guest then taps 「この Tier 表を Share」
- **THEN** the device's share sheet receives the tier list image, all artists under NEARBY

### Requirement: My Artists offers the tier list image

Under the rows of the Tier view, My Artists SHALL show the button 「この Tier 表を Share」 (EN "Share this tier list") to guests and signed-in fans alike, while it lists at least one followed artist and the Tier view is outside edit mode. The page header SHALL have no Share button, and the list view SHALL offer no share of the tier list. The button SHALL NOT be shown while the list is loading.

#### Scenario: The list view offers no share
- **WHEN** a fan is on the list view
- **THEN** neither the page header nor the list offers to share the tier list

#### Scenario: Edit mode
- **WHEN** the fan chooses Edit on the Tier view
- **THEN** the Tier view in edit mode shows no share button

### Requirement: The tier list's share button opens the share sheet

A tap on the tier list's share button SHALL open the device's share sheet directly, with no preview, and hand it in one share the tier list image of the rows as they are now, the hashtag `#遠征Tier表` as text, and the Welcome address carrying the campaign values of a tier list share (stories/recommend-liverty-music-to-a-friend).

#### Scenario: Share from the Tier view
- **WHEN** a fan on the Tier view with 3 artists under NEARBY taps 「この Tier 表を Share」
- **THEN** the device's share sheet receives the tier list image of those 3 artists, `#遠征Tier表` and the Welcome address with `utm_campaign=tier`, and no preview is shown

#### Scenario: Share after a move
- **WHEN** a fan moves an artist from NEARBY to AWAY, presses Done and then taps the button
- **THEN** the shared image shows that artist under AWAY

### Requirement: The tier list's share button waits for the image

The tier list image SHALL be drawn before the tap. The tier list's share button SHALL be disabled until the image is ready, and while no artist is under AWAY, NEARBY or HOME. When the image cannot be made, My Artists SHALL say so and offer to try again.

#### Scenario: Everyone kept off the image
- **WHEN** every followed artist is under 「画像に載せない」
- **THEN** the button under the rows is disabled

#### Scenario: The image cannot be made
- **WHEN** making the image fails
- **THEN** My Artists says the image could not be made and offers to try again, and the button stays disabled

### Requirement: After the tier list's share the fan stays on the Tier view

Where the browser cannot share files, the tier list image SHALL be downloaded instead. When the fan cancels, the Tier view SHALL stay as it was; when the share fails, the app SHALL show an error snack. A share, a download or a share the fan closes without posting SHALL leave the fan on the Tier view, whatever the fan's onboarding story: onboarding forces no navigation (stories/complete-onboarding), and the Timetable stays on the bottom navigation.

#### Scenario: Browser that cannot share files
- **WHEN** a fan taps the button in a desktop browser that cannot share files
- **THEN** the tier list image is downloaded

### Requirement: The tier list's share is reported once

When the tier list's share ends, the app SHALL send one usage analytics event stating whether it completed, was cancelled or was downloaded, how many artists the image shows and how many are kept off it; it SHALL send no share preview event for the tier list.

#### Scenario: The tier share is reported
- **WHEN** a guest with 8 artists in the rows and 2 kept off the image completes the share
- **THEN** one tier list share event with the outcome completed, 8 artists and 2 kept off is sent, and no share preview event

### Requirement: The tier list image

The tier list image SHALL show three rows, AWAY, NEARBY and HOME in this order, each headed by a band in its level colour holding the level's name and its caption (AWAY 「全国どこでも」, NEARBY 「周辺まで」, HOME 「HOMEエリアなら」), and the artists in that row of the Tier view as cards filled with their colours, their names in white with the halo of design-tokens "Artist colours". It SHALL NOT show an artist under 「画像に載せない」. It SHALL contain no photograph of an artist.

#### Scenario: Rows follow the Tier view
- **WHEN** a fan has Vaundy under AWAY, King Gnu under NEARBY, sumika under HOME, Ado at Watch and Yorushika at Away kept under 「画像に載せない」
- **THEN** the image shows Vaundy under AWAY, King Gnu under NEARBY and sumika under HOME, and neither Ado nor Yorushika

### Requirement: The cards of the tier list image

As in the Tier view, a card of the tier list image SHALL be as wide as its name needs, all cards SHALL be the same height, and the cards of a row SHALL be placed from the left in the Tier view's order, continuing on the next line when the next card does not fit. No name SHALL overlap another or be drawn in type smaller than 24 px on the 1080 px wide image; a name too wide for its row at that size SHALL be cut with 「…」.

#### Scenario: Cards follow their names
- **WHEN** a fan shares a tier list with Ado and ずっと真夜中でいいのに。 under NEARBY
- **THEN** the image shows the card of ずっと真夜中でいいのに。 wider than that of Ado, both the same height, in the Tier view's order

### Requirement: The tier list image shows at most 30 artists

The tier list image SHALL show at most 30 artists, taken from AWAY first, then NEARBY, then HOME, and say how many more there are when it leaves any out. Its rows SHALL be equal in height until one holds more artists than fit, and only then SHALL that row take height from the others.

#### Scenario: More artists than fit
- **WHEN** a fan has 34 artists under NEARBY and none elsewhere
- **THEN** the image shows 30 of them and says 4 more

### Requirement: The tier list image carries the app's name and title only

The tier list image SHALL carry the app's name above the title 「好きなアーティストのためなら どこまで行く?」, and no hashtag, closing line or address: the hashtag goes into the text of the post (global/share-preview), and the address is the post's link.

#### Scenario: Nothing below the rows
- **WHEN** a fan shares a tier list of 8 artists
- **THEN** the image shows no `#遠征Tier表`, no 「君はどこまで行く?」 and no `liverty-music.app`, and the HOME row ends where those lines began

### Requirement: Raising a hype level flashes the artist's colour

When the fan raises an artist's hype level with the 🔥 dots of the list view (moves it towards Away), a burst of light in the artist's stable colour SHALL spread from the chosen dot and fade out within 600 ms. The burst SHALL NOT move the row or any control; a prompt card that comes back with the hype change (global/prompt-card "One prompt card at the top of the list") still takes its place at the top of the list. Lowering a level SHALL NOT flash.

#### Scenario: Raising to Away
- **WHEN** the fan, with no closed prompt card to bring back, moves an artist from Home to Away
- **THEN** a burst in the artist's colour spreads from the Away dot and is gone within 600 ms, and the row does not move

#### Scenario: Raising brings back a closed prompt card
- **WHEN** a guest who closed the sign-up card moves an artist from Home to Away
- **THEN** the sign-up card is the first item of the list again, and the burst spreads from the artist's Away dot where the dot now is

#### Scenario: Lowering
- **WHEN** the fan moves an artist from Away to Near
- **THEN** no burst plays

### Requirement: When a raised hype level does not flash

The burst of a raised hype level SHALL play after the change is shown, so a failed save that reverts the level shows the revert, not a second burst. Under reduced motion no burst SHALL play. A move in the Tier view ("Moving an artist in the Tier view") has no dot and SHALL NOT flash.

#### Scenario: Reduced motion
- **WHEN** the fan raises a level while `prefers-reduced-motion: reduce` is active
- **THEN** no burst plays

### Requirement: Edit mode in the Tier view

The Tier view SHALL have an edit mode of its own, entered by choosing "編集" / "Edit" in the action menu while the Tier view is shown and left by pressing the "完了" / "Done" bar. In edit mode an artist SHALL be moved as "Moving an artist in the Tier view" states, and the Share button, the swap tile and the action menu SHALL be hidden; they SHALL be shown again when edit mode ends. Edit mode in the Tier view SHALL offer no unfollow: unfollowing is done in the list view's edit mode.

#### Scenario: Entering edit mode on the Tier view
- **WHEN** a fan on the Tier view chooses Edit in the action menu
- **THEN** the Tier view stays on screen in edit mode, the Done bar is shown, and the Share button, the swap tile and the action menu are hidden

#### Scenario: Leaving edit mode
- **WHEN** the fan presses Done
- **THEN** the Done bar is hidden, the Share button, the swap tile and the action menu are shown again, and a swipe on a card scrolls the view

### Requirement: Outside edit mode the Tier view is for looking

Outside edit mode the Tier view SHALL be for looking: a swipe that starts on a card SHALL scroll the view, and a tap on a card SHALL neither select nor move it.

#### Scenario: Swiping over cards scrolls
- **WHEN** a fan with 40 artists under NEARBY puts a finger on a card of the Tier view outside edit mode and swipes up
- **THEN** the view scrolls and the card stays in its row

#### Scenario: Tapping a card outside edit mode
- **WHEN** a fan taps a card of the Tier view outside edit mode and then taps the AWAY row
- **THEN** no card is selected and no artist moves

### Requirement: The Tier view's edit mode is not kept across navigation

The Tier view's edit mode SHALL NOT be kept across navigation: a fan who leaves My Artists in edit mode SHALL find the Tier view outside edit mode on return.

#### Scenario: Edit mode is not kept
- **WHEN** a fan leaves My Artists while the Tier view is in edit mode and later opens My Artists on the Tier view
- **THEN** the Tier view is outside edit mode

### Requirement: Rows become drop targets while an artist is moved

From the moment a fan in the Tier view's edit mode starts dragging a card or selects an artist by tapping it, until the artist is moved, the drag ends elsewhere, the selection ends or edit mode ends, the Tier view SHALL show its four rows as drop targets, each holding the row's name, and hide every card other than the one being moved, so that AWAY, NEARBY, HOME and 「画像に載せない」 are all on the screen together, whatever the scroll position and however many artists the fan follows.

#### Scenario: A row out of view is reached
- **WHEN** a fan in edit mode with 60 artists under NEARBY has scrolled to the end of NEARBY and starts dragging the last card
- **THEN** the other cards are hidden, AWAY, NEARBY, HOME and 「画像に載せない」 are all on the screen as drop targets, and dropping the card on AWAY puts the artist under AWAY with its hype level Away

### Requirement: The size and name of a drop target

The Tier view's four drop targets SHALL share the height of the visible area equally, each at least 64 px and at most 120 px tall and as wide as the row, and SHALL keep the row's name as its accessible name.

#### Scenario: Drop targets on a small screen
- **WHEN** a fan starts dragging a card on a 320 × 568 px screen
- **THEN** the four drop targets and the Done bar are all on the screen, each target at least 64 px tall, and no row name is cut off

### Requirement: What a drop target looks like

From the start of a move every drop target of the Tier view SHALL look like a place to drop: its border dashed in its row's colour and its inside tinted with that colour. During a move the band SHALL show the row's name, and its push caption SHALL be hidden; the row the artist comes from SHALL be marked as its current row, and a tap on it SHALL move nothing.

#### Scenario: Selecting by tap shows the drop targets
- **WHEN** a fan in edit mode taps Vaundy under NEARBY
- **THEN** the other cards are hidden, the four rows are shown as drop targets with NEARBY marked as Vaundy's row
- **WHEN** the fan taps 「画像に載せない」
- **THEN** Vaundy is under 「画像に載せない」 with its level Nearby, its hype level is unchanged, and the rows and cards return

### Requirement: A card selected by tap stays in its row's band

A Tier view card selected by tap SHALL stay visible, selected, in its own row's band after the row's name, cut with 「…」 when its name is longer than the space left; a tap on it SHALL end the selection, and the rows and the cards SHALL return as they were, at the scroll position they had. Only the source row of a tap selection SHALL show a card in its band.

#### Scenario: Tap selection on a small screen
- **WHEN** a fan on a 320 × 568 px screen taps the card 「ずっと真夜中でいいのに。」 under NEARBY
- **THEN** the four drop targets and the Done bar are all on the screen, the selected card is shown in NEARBY's band after the name NEARBY, cut with 「…」 if it does not fit, and no row name is cut off
- **WHEN** the fan taps the selected card
- **THEN** the selection ends and the rows and cards return at the scroll position they had

### Requirement: A dragged card shows where it will land

A card dragged in the Tier view SHALL stay under the finger while the rows change, raised above the page (a shadow, slightly enlarged) and not rotated. While it is over a drop target, the target SHALL fill with its row's colour and show, where the card will land, an outline of the card's size, to show that a drop there moves the artist. When the move ends without a drop on another row, the rows and the cards SHALL return as they were, at the scroll position they had.

#### Scenario: Dropping nowhere
- **WHEN** a fan scrolled to the middle of NEARBY drags a card and lifts the finger outside every row
- **THEN** no artist moves, and the rows and cards return at the scroll position they had

### Requirement: The change to drop targets is animated

The change of the Tier view's rows to drop targets and back SHALL be animated; with a reduced-motion preference it SHALL happen at once.

#### Scenario: Reduced motion
- **WHEN** a fan with `prefers-reduced-motion: reduce` starts dragging a card
- **THEN** the rows become drop targets at once, with no animation

### Requirement: A fan sets an artist's hype level with one tap

Each artist row of the list SHALL show the artist's name and, on the same row, the four hype levels as dots joined by a line, under the header's columns. An artist's four levels are one choice: one tap on a dot picks that level and unmarks the others, without opening anything.

#### Scenario: Each row offers the four levels

- **WHEN** the list shows an artist
- **THEN** its row shows the name, cut off with an ellipsis when too long, and four dots on one line
- **AND** each dot can be tapped on an area of at least 48 px square

#### Scenario: A tap picks a level

- **WHEN** the fan taps a dot
- **THEN** that level is marked on the row and saved
- **AND** the artist's other levels are unmarked, and no other artist's level changes

#### Scenario: A screen reader hears the levels

- **WHEN** a screen reader reads a row
- **THEN** each dot is a choice named by the artist and the level
- **AND** the artist's current level is the chosen one from the first display on

### Requirement: The marked dot shows how strong the level is

The dot of the artist's current level SHALL be 14 px across, the others 8 px. It SHALL look stronger the higher the level: Watch a plain ring, Home an 8 px glow at 30% in the artist's colour, Nearby a 16 px glow at 50% that pulses every 2 s, Away a 24 px glow at 60% inside a 48 px one at 20% that pulses every 1.5 s. Under reduced motion nothing pulses.

#### Scenario: Each level has its own look

- **WHEN** rows stand at Watch, Home, Nearby and Away
- **THEN** each marked dot has its level's look, in the artist's colour above Watch

#### Scenario: Reduced motion stops the pulse

- **WHEN** the fan asks for reduced motion
- **THEN** the marked dot does not pulse
- **AND** keeps its border and glow

### Requirement: A guest's hype levels are kept on the device

A guest SHALL be able to change a hype level as often as they like, during onboarding and after it. Each change is kept on the device, opens no dialog and leaves onboarding where it was.

#### Scenario: A guest changes a level during onboarding

- **WHEN** a guest changes a level while onboarding
- **THEN** the level stays and onboarding does not move on

#### Scenario: A guest changes a level again

- **WHEN** a guest changes a level again, on the same artist or another
- **THEN** every change applies

#### Scenario: A guest changes a level after onboarding

- **WHEN** a guest who finished onboarding changes a level
- **THEN** the level is kept on the device, also after a reload
- **AND** no dialog opens

### Requirement: The Tier view leads to the display name

Wherever the Tier view shows the button 「この Tier 表を Share」, it SHALL show beside it a control that opens the display name sheet (global/display-name-sheet), to guests and signed-in fans alike. The control SHALL read 「ニックネームを入れる」 (EN "Add a nickname") while there is no display name, and SHALL show the display name when there is one. After a save the tier list image SHALL be made again with the new state before the share button is enabled.

#### Scenario: Guest adds a name before sharing
- **WHEN** a guest on the Tier view taps 「ニックネームを入れる」, saves `りん` and taps 「この Tier 表を Share」
- **THEN** the device's share sheet receives a tier list image that shows `りん`

#### Scenario: Name already set
- **WHEN** a fan with the display name `りん` opens the Tier view
- **THEN** the control shows `りん`, and tapping it opens the sheet with `りん` in the field

#### Scenario: Sharing without a name
- **WHEN** a guest without a display name taps 「この Tier 表を Share」
- **THEN** the device's share sheet opens at once, and nothing asks for a name

#### Scenario: Edit mode
- **WHEN** the Tier view is in edit mode
- **THEN** the control is not shown

### Requirement: A failed unfollow is tried once more

When a signed-in fan unfollows an artist on My Artists and `FollowService.Unfollow` fails, the app SHALL send it once more. When that fails too, the artist SHALL be listed again at its place and a message SHALL say that the unfollow failed.

#### Scenario: Second attempt succeeds

- **WHEN** a signed-in fan unfollows an artist, the call fails and the second one succeeds
- **THEN** the artist stays off the list and no message is shown

#### Scenario: Both attempts fail

- **WHEN** a signed-in fan unfollows the third artist of the list and both calls fail
- **THEN** the app sends no third call, the artist is listed third again and a message says that the unfollow failed
