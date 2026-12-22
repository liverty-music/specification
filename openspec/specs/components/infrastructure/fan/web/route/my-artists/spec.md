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

- **WHEN** the header and any artist row are visible simultaneously
- **THEN** the center of each header label SHALL be horizontally aligned, within 1 px, with the center of the corresponding dot in the artist row

#### Scenario: Header remains visible during scroll

- **WHEN** the user scrolls the artist list by 300 px on a 375 × 600 px screen with 40 followed artists
- **THEN** the header SHALL stay at the same position it had before the scroll
- **AND** every header label SHALL be fully visible, with no part of a row, a dot or a track line drawn over it
- **AND** the header SHALL have a `[data-hype-header]` attribute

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

### Requirement: Inline Dot Slider

Each artist row in the My Artists list view SHALL include a 4-stop discrete dot slider for hype level selection, enabling 1-tap changes without opening a bottom sheet.

The artist row SHALL be a presentation component with no business logic of its own. It SHALL take the artist and render the active dot from the artist's current hype level, and SHALL tell the page which artist and level the fan picked with a bubbling `hype-changed` event. The row SHALL NOT contain authentication, onboarding or persistence logic.

The slider SHALL use native HTML `<fieldset>` with a visually hidden `<legend>` as the group container. Each hype stop SHALL be a `<label>` wrapping a native `<input type="radio">` (visually hidden) and a visual dot `<span>`. Each radio input SHALL carry its level as its model (`model.bind`). When the user taps a dot, the radio's native `change` event bubbles through the light DOM and the row reports the pick to the page in a `hype-changed` event; the page decides whether to accept or revert the change, and the radio of the artist's current level is the checked one afterwards.

#### Scenario: Slider renders on each artist row

- **WHEN** an artist row renders in list view
- **THEN** the row SHALL display the artist name (left-aligned, truncated with ellipsis) and the dot slider (right-aligned) on the same row
- **AND** the slider SHALL display 4 dot stops connected by a 2px track line
- **AND** the active dot SHALL be 14px diameter; inactive dots SHALL be 8px diameter
- **AND** each dot SHALL have a minimum 48x48px transparent tap target area

#### Scenario: User taps a dot

- **WHEN** a user taps any dot on a slider
- **THEN** the tapped radio SHALL be the checked one of its group
- **AND** the native `change` event SHALL bubble through the custom element boundary, and the row SHALL tell the page which artist and level were picked with a bubbling `hype-changed` event
- **AND** the page SHALL handle that event to apply business logic

#### Scenario: Parent accepts hype selection

- **WHEN** the parent does NOT revert the bound property after a `change` event
- **THEN** the slider SHALL remain at the new position: the picked radio stays checked and its dot is the active one

#### Scenario: Parent reverts hype selection

- **WHEN** the parent reverts the bound property (e.g., `artist.hype = prevValue`) after a `change` event
- **THEN** the slider SHALL return to the previous dot position: the previous level's radio is the checked one and its dot the active one
- **AND** the programmatic update SHALL NOT trigger another `change` event (native DOM behavior)

#### Scenario: Active dot reflects hype tier CSS effects

- **WHEN** the slider renders with a specific hype level selected
- **THEN** the active dot SHALL apply CSS glow effects based on the `HypeType` enum value:
  - WATCH: `1px solid` `outline-variant` border, no glow
  - HOME: `1px solid` artist-color border, the dot at 40% opacity, `box-shadow: 0 0 8px` at 30% opacity
  - NEARBY: artist-color `2px solid` border, `box-shadow: 0 0 16px` at 50% opacity, gentle pulse animation
  - AWAY: artist-color `2px solid` border, layered glow (`0 0 24px` at 60% + `0 0 48px` at 20%), strong pulse animation
- **AND** the CSS `data-level` attribute SHALL be the level's name (`watch`, `home`, `nearby`, `away`)
- **AND** the artist color SHALL be derived from the existing deterministic color generator

#### Scenario: Reduced motion preference

- **WHEN** the user has `prefers-reduced-motion: reduce` enabled
- **THEN** all pulse animations on active dots SHALL be disabled
- **AND** static border and glow styles SHALL remain visible

#### Scenario: Native radio input semantics

- **WHEN** the artist table renders
- **THEN** the entire table SHALL be wrapped in a `<fieldset>` with a visually hidden `<legend>` (the page title serves as label)
- **AND** each hype stop within a row SHALL be a `<label>` containing a visually hidden `<input type="radio">` and a visual dot `<span>`
- **AND** all radio inputs for one artist SHALL share a `name` attribute scoped to the artist (e.g., `hype-{artistId}`)
- **AND** each radio SHALL carry its level as its model (`model.bind`), and the radio of the artist's current level SHALL be the checked one from the first display on, so assistive technology announces it

### Requirement: Slider Track Vertical Centering

The slider track line SHALL be vertically centered within the slider grid cell using CSS logical properties.

#### Scenario: Track is vertically centered

- **WHEN** the slider renders
- **THEN** the `.hype-slider-track` element SHALL use `inset-block-start: 50%` and `translate: 0 -50%` to center vertically within the grid row
- **AND** the track SHALL remain centered across viewport sizes

### Requirement: Slider dot positions align with header columns

The 4 dot stops of every artist row SHALL align with the 4 header legend columns at every viewport width.

#### Scenario: Slider spans header dot columns

- **WHEN** the page renders on a 320 px, a 375 px and a 768 px wide screen
- **THEN** on each width the center of every dot stop SHALL be horizontally aligned, within 1 px, with the center of its header column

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

### Requirement: Hype Change Persisted for Guest Users

The system SHALL persist hype changes made by guest users to localStorage without reverting them, and SHALL keep hype editing fully decoupled from onboarding state. Changing a hype level SHALL NOT advance, complete, or otherwise mutate onboarding state, and a repeated hype change (second tap onward) SHALL always apply.

#### Scenario: Guest user changes hype during onboarding

- **WHEN** a guest user changes a hype level while `OnboardingService.isOnboarding` is `true`
- **AND** the user is not authenticated
- **THEN** the system SHALL persist the hype value in the artist's entry of `guest.followedArtists`
- **AND** the system SHALL NOT revert the hype change in the UI
- **AND** the system SHALL NOT mutate onboarding state (no step advance, no completion)
- **AND** the sign-up card SHALL be shown at the top of the list, including when the guest had closed it (global/prompt-card "One prompt card at the top of the list")

#### Scenario: Repeated hype change applies every time

- **WHEN** a guest user changes a hype level
- **AND** then changes a hype level a second (or subsequent) time on the same or another artist
- **THEN** every change SHALL apply and persist
- **AND** no change SHALL be reverted due to onboarding state

#### Scenario: Guest user changes hype after onboarding completion

- **WHEN** a guest user (onboarding completed) changes a hype level on the My Artists page
- **THEN** the system SHALL persist the hype value in `GuestService`
- **AND** the system SHALL NOT show a modal dialog
- **AND** the sign-up card SHALL be shown at the top of the list, including when the guest had closed it

### Requirement: My Artists page help content documents all available gestures

The My Artists page help content SHALL explain how to unfollow an artist via edit mode. The help text SHALL say that choosing "編集" / "Edit" in the action menu at the bottom centre (the action menu in the bottom navigation bar) reveals a per-row remove control that unfollows immediately (with Undo). The help content SHALL NOT reference a long-press-to-unfollow gesture or an Edit control in the page header. The exact help copy is stated by the page help surface ("Page-specific Help Content").

#### Scenario: Help text visible to touch device users

- **WHEN** the user opens the My Artists page help (on any device, including touch)
- **THEN** help content explains that choosing Edit in the action menu at the bottom centre reveals a per-row remove control to unfollow an artist
- **AND** the help content does not mention a long-press unfollow gesture or a header Edit control

#### Scenario: Help text available in all supported locales

- **WHEN** the app is displayed in any supported locale (Japanese, English)
- **THEN** the edit-mode unfollow help text is translated and rendered correctly

### Requirement: My Artists hype column headers render invariant English

The artists-table column-header cells (`.hype-col-header` in `my-artists-route.html`) SHALL render the four hype tier labels as invariant English brand expressions (`Watch`, `Home`, `Nearby`, `Away`) directly in the template, not through an `entity.hype.values.*` i18n binding.

#### Scenario: Column header label rendering

- **WHEN** the My Artists table renders in either JA or EN locale
- **THEN** each `.hype-col-header` cell SHALL display `[emoji]` followed by the invariant English tier label
- **AND** the cell SHALL NOT contain a `<small t="entity.hype.values.*">` element

#### Scenario: Tier label per column

- **WHEN** the table renders
- **THEN** the four `.hype-col-header` cells SHALL display, in order:
  - `👀 Watch`
  - `🔥 Home`
  - `🔥🔥 Nearby`
  - `🔥🔥🔥 Away`
- **AND** these surface forms SHALL remain identical across all supported locales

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

The My Artists page SHALL offer an "編集" / "Edit" action in its action menu whenever at least one followed artist is listed. Choosing it on the list view SHALL put the list into edit mode and close the launcher; in edit mode each artist row SHALL display a remove (−) control as a single-tap, single-pointer affordance available on all pointer types (touch and mouse), in place of the row's hype controls, and a "完了" / "Done" bar SHALL be shown in the list. Pressing Done SHALL leave edit mode and hide the remove controls. Choosing it on the Tier view SHALL enter the Tier view's edit mode ("Edit mode in the Tier view") and close the launcher. While in edit mode the action menu SHALL NOT be shown, so neither Edit nor the Settings item of the tab pages is offered; it SHALL be shown again when edit mode ends. Edit mode SHALL NOT depend on any path-based or timed gesture (no swipe, no long-press) to be entered or left, satisfying single-pointer operability (WCAG 2.5.1).

#### Scenario: Entering edit mode reveals remove controls

- **WHEN** the user chooses Edit in the action menu on the list view of the My Artists page
- **THEN** every artist row displays a remove (−) control in place of its hype controls
- **AND** the Done bar is shown and the launcher closes
- **AND** the action menu is not shown until the user presses Done

#### Scenario: Leaving edit mode hides remove controls

- **WHEN** the user presses Done while the list view is in edit mode
- **THEN** the remove controls are no longer displayed
- **AND** the list returns to its default presentation with hype controls

#### Scenario: Remove control is available on all pointer types

- **WHEN** the My Artists page is viewed on a touch device OR a mouse device
- **AND** the list view is in edit mode
- **THEN** the per-row remove (−) control is visible and operable with a single tap or click
- **AND** no interaction requires a long-press or swipe gesture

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

#### Scenario: Edit mode exits when the last artist is removed

- **WHEN** the user is in edit mode on the list view and removes the last remaining artist
- **THEN** the list transitions to the empty state
- **AND** edit mode is exited

#### Scenario: Edit mode is not persisted across navigation

- **WHEN** the user leaves the My Artists page while in edit mode and later returns
- **THEN** the page opens in the default (non-editing) state

### Requirement: A hype change says where new concerts are pushed

When a hype level change made with the 🔥 dots on the list view applies for a signed-in fan, My Artists SHALL show one snack that says, in place words, which new concerts of the artist will reach the fan by push. The place words SHALL be 「全て」 for Away, the fan's home prefecture's short name (for example 「東京」) for Home, and that name followed by 「周辺」 (for example 「東京周辺」) for Nearby; with no home area, 「HOMEエリア」 takes the place of the prefecture name. The snack SHALL read, on one line when it fits:

| when | snack | action |
|---|---|---|
| push is on for this browser, Home, Nearby or Away | 「{{name}}の{{places}}の新着ライブをプッシュ通知します🔔」 | none |
| push is on for this browser, Watch | 「{{name}}の新着ライブはプッシュ通知しません」 | none |
| push is off for this browser, Home, Nearby or Away | 「{{name}}の{{places}}の新着ライブをプッシュ通知で受け取ろう🔔」 | the push offer (stated by the notification prompt surface) |

The English locale SHALL show equivalent texts. Push is on for this browser when the fan allowed notifications and this browser is registered for push.

When push is on, the snack for a level SHALL appear only the first time the fan picks that level on this device; later picks of the same level show no snack. When push is off, the snack SHALL appear on every change, except that Watch shows no snack then. A guest SHALL see no hype snack: the sign-up card is the guest's one prompt to sign up (global/prompt-card "One sign-up prompt on a screen"). A move in the Tier view shows no snack ("Moving an artist in the Tier view"). A change whose save fails SHALL show the failure message and no hype snack. Several changes to the same artist in a row SHALL leave only the latest snack for that artist on screen.

#### Scenario: First pick of Away with push on

- **WHEN** a signed-in fan with home JP-13 whose browser receives push sets ヨルシカ to Away for the first time on this device
- **THEN** a snack reads 「ヨルシカの全ての新着ライブをプッシュ通知します🔔」

#### Scenario: Second pick of the same level

- **WHEN** that fan later sets YOASOBI to Away
- **THEN** the change applies and no snack appears

#### Scenario: Nearby with push off

- **WHEN** a signed-in fan with home JP-13 whose notification permission is undecided sets Vaundy to Nearby, for the second time that day
- **THEN** a snack reads 「Vaundyの東京周辺の新着ライブをプッシュ通知で受け取ろう🔔」 with the push offer as its action

#### Scenario: Watch for the first time

- **WHEN** a signed-in fan whose browser receives push sets King Gnu to Watch for the first time on this device
- **THEN** a snack reads 「King Gnuの新着ライブはプッシュ通知しません」

#### Scenario: No home area

- **WHEN** a signed-in fan with no home area and push off sets ヨルシカ to Home
- **THEN** a snack reads 「ヨルシカのHOMEエリアの新着ライブをプッシュ通知で受け取ろう🔔」 with the push offer as its action

#### Scenario: Guest picks Home

- **WHEN** a guest sets ヨルシカ to Home with the 🔥 dots
- **THEN** the change applies and no snack appears, and the sign-up card stays the only prompt to sign up

#### Scenario: Quick changes to one artist

- **WHEN** a signed-in fan with push on sets ヨルシカ to Home and then to Away within a second, and both levels are picked for the first time
- **THEN** only the snack for Away remains on screen

#### Scenario: Save fails

- **WHEN** a signed-in fan changes a hype level and saving fails twice
- **THEN** the failure message is shown and no hype snack is shown

### Requirement: The screen's address

My Artists SHALL be served at `/my-artists`, with `view=tier` for the Tier view ("My Artists has a list view and a Tier view").

#### Scenario: The screen's address
- **WHEN** a fan taps the My Artists tab and My Artists opens on the list view
- **THEN** the address bar shows `/my-artists`

#### Scenario: Link to the Tier view
- **WHEN** a fan opens `/my-artists?view=tier`
- **THEN** My Artists shows the Tier view

### Requirement: Edit mode and the list's edits are animated

Entering and leaving edit mode, removing an artist and restoring it with "undo" SHALL each run as one View Transition on the artists' rows and the Done bar, so a row fades out or in, the rows around it move to their new places, the dots and the remove button cross-fade, and the Done bar fades in and out, instead of changing in one frame. The header and the bottom navigation SHALL NOT dip in opacity during it. Where the browser has no View Transitions, and under reduced motion, the edit is made at once.

#### Scenario: Undo restores a row without a jump

- **WHEN** the fan presses "undo" after removing an artist
- **THEN** the artist's row fades in at its old place while the rows below move down to make room
- **AND** edit mode is back on, as before

#### Scenario: Entering edit mode

- **WHEN** the fan enters edit mode
- **THEN** each row's dots cross-fade to its remove button and the Done bar fades in

### Requirement: A card shows the remaining follows when 3 or fewer remain

For a signed-in fan, My Artists SHALL show a card above the list when the fan can follow 3 or fewer more artists under their plan, and SHALL NOT show it otherwise. With 1 to 3 remaining it SHALL say 「あと{n}組フォローできるよ」; with none remaining it SHALL say 「フォローできる上限に達しました」. Under either it SHALL name the plan and its limit, 「{plan}は{limit}組まで」, where {plan} is 「無料の LIVE HOUSE プラン」, 「HALL プラン」 or 「ARENA プラン」, and at the limit of a plan that has a bigger one it SHALL add 「プランを大きくすると、もっとフォローできます。」. A ring SHALL show the number remaining and how much of the limit is in use. Either way it SHALL offer 「プランを見る」, which opens the Plan screen.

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

My Artists SHALL offer two views of the same followed artists: the list view, where each row has the 🔥 dots, and the Tier view (see "The Tier view"). A swap tile SHALL switch between them, for guests and signed-in fans alike. It SHALL have the same position on the screen and the same size as Discovery's swap tile (route/discovery "Swap tile switches between the Artists view and the Concerts view"), mirrored in left-handed mode. The tile SHALL follow Discovery's swap tile in look and motion (two arrows in a loop, the glyph of the view on screen large and the other view's glyph as a small badge, no text label, the same switching motion and its reduced-motion fade); the list view's glyph SHALL be three stacked lines and the Tier view's glyph three stacked bars of falling length. Its accessible name SHALL name the view a tap leads to: 「Tier 表」 on the list view and 「リスト」 on the Tier view (English: "Tier list" and "List").

The address SHALL be `/my-artists?view=tier` on the Tier view and `/my-artists` on the list view; switching SHALL rewrite it without adding a history entry. Without `view=tier` in the address, My Artists SHALL open on the view the fan used last on the same device, and on the list view when the device keeps nothing. Choosing Edit in the action menu SHALL enter the edit mode of the view on screen, without switching views.

#### Scenario: Switching views
- **WHEN** a fan on the list view taps the swap tile
- **THEN** My Artists shows the Tier view and the address becomes `/my-artists?view=tier`
- **AND** going back leaves My Artists as it would have without the switch

#### Scenario: One position on both screens
- **WHEN** a signed-in fan looks at the swap tile on Discovery and then on My Artists
- **THEN** the tile is at the same place on the screen and has the same size

#### Scenario: The last view is remembered
- **WHEN** a fan leaves My Artists on the Tier view and later opens My Artists from the bottom navigation
- **THEN** My Artists shows the Tier view

#### Scenario: The device keeps nothing
- **WHEN** the device's storage is unavailable and the fan opens `/my-artists`
- **THEN** My Artists shows the list view

#### Scenario: Edit from the Tier view
- **WHEN** a fan on the Tier view chooses Edit in the action menu
- **THEN** My Artists still shows the Tier view, in edit mode, and the address stays `/my-artists?view=tier`

### Requirement: The Tier view

The Tier view SHALL show the tier list image's title above four rows, top to bottom: AWAY, NEARBY and HOME, each holding the followed artists at that hype level, and 「画像に載せない」, below them, holding the artists the fan keeps off the tier list image and every artist at Watch. Each row SHALL be headed by a band across its full width that names it, coloured by level for AWAY, NEARBY and HOME. Each of the three level bands SHALL state, beside the name, which concerts reach the fan by push at that level, in the words of the help's tier table: AWAY 「全てのライブを通知」, NEARBY 「近くのライブも通知」, HOME 「HOMEエリアのライブを通知」. The band of 「画像に載せない」 SHALL hold its name only: the name says what the row does, and a first-time visitor cannot read a note about hype there. Its English label SHALL be 「Keep off the image」.

Each artist SHALL be a card filled with the artist's colours and showing its name in white with the halo of design-tokens "Artist colours"; a card in 「画像に載せない」 SHALL also show its hype level. A card SHALL be as wide as its name needs and no wider than its row; a name wider than the row SHALL be cut with 「…」. Every card SHALL be the same height and at least 48 × 48 px. The cards of a row SHALL be placed from the left in the order the list view shows the artists, and SHALL continue on the next line when the next card does not fit. A row with no artist SHALL keep the height of one line of cards, and SHALL show an empty drop area with 「ここにドロップ」 only in edit mode. When the rows together are shorter than the screen, AWAY, NEARBY and HOME SHALL each grow by the same share of the room that is left, so that the rows and the share button below them fill the screen instead of leaving a blank; 「画像に載せない」 keeps its own height. Under the rows SHALL be the button that shares the tier list ("My Artists offers the tier list image"). The view SHALL scroll when its content is taller than the screen. The English locale SHALL show equivalent texts.

#### Scenario: Rows follow the hype levels
- **WHEN** a fan with Vaundy at Away, King Gnu at Nearby, sumika at Home and Ado at Watch opens the Tier view
- **THEN** Vaundy is under AWAY, King Gnu under NEARBY, sumika under HOME, and Ado under 「画像に載せない」 with its level Watch

#### Scenario: Right after following
- **WHEN** a guest who has just followed 6 artists opens the Tier view
- **THEN** all 6 are under NEARBY, and AWAY and HOME show empty drop areas

#### Scenario: The kept-off row has one label
- **WHEN** a fan opens the Tier view
- **THEN** the last row's band reads 「画像に載せない」 and nothing else, and no row says 「Hype はそのまま」

#### Scenario: Cards follow their names
- **WHEN** NEARBY holds Ado, ずっと真夜中でいいのに。 and Eve on a 360 px wide screen
- **THEN** the card of ずっと真夜中でいいのに。 is wider than those of Ado and Eve, all three are the same height, and they keep the list view's order

#### Scenario: A lone card is not stretched
- **WHEN** HOME holds only Ado
- **THEN** Ado's card is as wide as its name needs and the rest of the line stays empty

#### Scenario: A few artists fill the screen
- **WHEN** a fan with three artists, all under NEARBY, opens the Tier view on a 375 × 812 px screen
- **THEN** AWAY and HOME, which are empty, are of equal height and taller than their bands alone, and the share button is in the lower part of the screen, with no blank page under the rows

#### Scenario: A row of 30 artists is shorter
- **WHEN** a fan has 30 artists under NEARBY with names of 2 to 12 characters on a 360 px wide screen
- **THEN** NEARBY is shorter than the 890 px that 30 cards in two columns needed

#### Scenario: A very long name
- **WHEN** an artist's name is wider than its row
- **THEN** its card is as wide as the row and the name ends in 「…」

### Requirement: Moving an artist in the Tier view

In the Tier view's edit mode ("Edit mode in the Tier view"), the fan SHALL move an artist to another row by dragging it onto the row, or by tapping it and then tapping the row, so that no move needs a dragging movement (WCAG 2.5.7); while the artist is moved, the rows are drop targets ("Rows become drop targets while an artist is moved"). Outside edit mode no artist SHALL be moved. In edit mode a drag with a mouse or a pen SHALL start as soon as the card moves. A finger SHALL lift a card once it has rested on it for 200 ms and has moved less than 6 px; from then on the card follows the finger and the view does not scroll. A swipe with a finger that moves before those 200 ms are over scrolls the view and lifts nothing, so that a view full of cards stays scrollable. After a move takes effect, and after a drag or selection ends with no move, the view SHALL be at the scroll position it had before the move began; it SHALL NOT scroll to the artist's new row. A tapped artist SHALL stay selected, visibly and for assistive technology, until it is moved, tapped again, another artist is tapped or edit mode ends. A move SHALL take effect as follows:

| From | To | Effect |
|---|---|---|
| AWAY, NEARBY or HOME | another of these rows | the artist's hype level becomes that row's level, set by the fan, saved as a change made with the 🔥 dots is saved |
| AWAY, NEARBY or HOME | 「画像に載せない」 | the artist is kept off the tier list image on this device; the hype level does not change |
| 「画像に載せない」 | AWAY, NEARBY or HOME | the artist is no longer kept off the image, and its hype level becomes that row's level, set by the fan |

A move SHALL show no hype snack, because the row already says what the level does. A move whose hype save fails SHALL put the artist back in its row and show the failure message. Which artists are kept off the image SHALL be kept on the device, for a guest and for a signed-in fan alike, and SHALL survive sign-up on the same device; unfollowing an artist SHALL forget it.

#### Scenario: Move to AWAY by tapping
- **WHEN** a guest in edit mode taps Vaundy under NEARBY and then taps the AWAY row
- **THEN** Vaundy is under AWAY, its hype level is Away and set by the fan, and no snack appears

#### Scenario: Move with no long press
- **WHEN** a fan on a phone in edit mode rests a finger on a card under NEARBY for 200 ms, moving less than 6 px, and then moves it onto the AWAY row
- **THEN** the card is lifted when the 200 ms are over, follows the finger without the view scrolling, and the artist is under AWAY when the finger is lifted

#### Scenario: Swiping over cards in edit mode scrolls
- **WHEN** a fan on a phone in edit mode starts a swipe on a card at once, with 30 or more artists under NEARBY
- **THEN** the view scrolls and no card is lifted

#### Scenario: A move leaves the view where it was
- **WHEN** a fan in edit mode scrolled to the middle of NEARBY moves an artist to AWAY
- **THEN** the artist is under AWAY and the view is at the scroll position it had

#### Scenario: An empty row names a drop only in edit mode
- **WHEN** a fan opens the Tier view with no artist under 「画像に載せない」 and then chooses Edit
- **THEN** the empty row shows only its band before Edit, and shows 「ここにドロップ」 once the Tier view is in edit mode

#### Scenario: Keep an artist off the image
- **WHEN** a signed-in fan in edit mode drags King Gnu from NEARBY onto 「画像に載せない」
- **THEN** King Gnu is under 「画像に載せない」 with its level Nearby, its hype level is unchanged, and the tier list image no longer shows it

#### Scenario: Bring a Watch artist onto the image
- **WHEN** a fan in edit mode moves Ado, at Watch, from 「画像に載せない」 to HOME
- **THEN** Ado is under HOME and its hype level is Home

#### Scenario: Save fails
- **WHEN** a signed-in fan in edit mode moves an artist to AWAY and saving fails twice
- **THEN** the artist returns to its previous row and the failure message is shown

#### Scenario: Selection ends with edit mode
- **WHEN** a fan in edit mode taps Vaundy and then presses Done
- **THEN** no artist is selected and Vaundy stays in its row

### Requirement: The Tier view's guide moment

When the Tier view opens and no followed artist has a hype level set by the fan, My Artists SHALL show the guide moment `myArtists.tier` (global/guide-moment), for a guest and a signed-in fan alike, with the line 「遠征してでも会いたいアーティストは AWAY へ！」 (EN "Artists you'd travel to see go in AWAY!"). The moment SHALL put the Tier view in edit mode, so that the fan can move at once. Its lit area SHALL run from the AWAY row down to the row that holds the artist to move: NEARBY, or HOME when NEARBY is empty. While the rows are drop targets, the lit area SHALL cover all four of them, so that a tap or a drop on any row is a use of the moment's target and none is a tap on the dimmed area. Once the line has appeared, a finger SHALL show that artist's card being lifted, the rows turning into drop targets and the card being carried to AWAY, repeatedly; the demonstration SHALL change no hype level, and with a reduced-motion preference it SHALL NOT be shown. The fan's first move SHALL end the moment, count as using it, and end the edit mode the moment opened, so that the Share button is shown at once. Pressing Done while the moment is shown SHALL end the moment and edit mode together.

#### Scenario: First visit to the Tier view
- **WHEN** a guest whose 5 follows are all at the default Nearby opens the Tier view for the first time
- **THEN** the Tier view is in edit mode, the screen is dimmed except the AWAY and NEARBY rows, 「遠征してでも会いたいアーティストは AWAY へ！」 is shown, and a finger lifts the card, the rows turn into drop targets, and the finger carries the card to AWAY
- **WHEN** the guest moves that artist to AWAY
- **THEN** the moment ends, edit mode ends, and the button 「この Tier 表を Share」 is shown

#### Scenario: First move to a row below the artist
- **WHEN** the moment is shown for an artist under NEARBY and the guest drags the card onto 「画像に載せない」
- **THEN** the artist is under 「画像に載せない」, the moment ends and counts as used, edit mode ends, and the button 「この Tier 表を Share」 is shown

#### Scenario: Sharing without moving
- **WHEN** the moment is shown and the guest presses Done
- **THEN** the moment ends, edit mode ends, and the button 「この Tier 表を Share」 is shown
- **WHEN** the guest then taps 「この Tier 表を Share」
- **THEN** the device's share sheet receives the tier list image, all artists under NEARBY

#### Scenario: A fan who set a level before
- **WHEN** a signed-in fan who once set an artist to Away opens the Tier view on a new device
- **THEN** the moment does not appear and the Tier view opens outside edit mode

### Requirement: My Artists offers the tier list image

Under the rows of the Tier view, My Artists SHALL show the button 「この Tier 表を Share」 (EN "Share this tier list") to guests and signed-in fans alike, while it lists at least one followed artist and the Tier view is outside edit mode. The page header SHALL have no Share button, and the list view SHALL offer no share of the tier list. The button SHALL NOT be shown while the list is loading.

A tap SHALL open the device's share sheet directly, with no preview, and hand it in one share the tier list image of the rows as they are now, the hashtag `#遠征Tier表` as text, and the Welcome address carrying the campaign values of a tier list share (stories/recommend-liverty-music-to-a-friend). The image SHALL be drawn before the tap. The button SHALL be disabled until the image is ready, and while no artist is under AWAY, NEARBY or HOME. When the image cannot be made, My Artists SHALL say so and offer to try again. Where the browser cannot share files, the image SHALL be downloaded instead. When the fan cancels, the Tier view SHALL stay as it was; when the share fails, the app SHALL show an error snack. When the share ends, the app SHALL send one usage analytics event stating whether it completed, was cancelled or was downloaded, how many artists the image shows and how many are kept off it; it SHALL send no share preview event for the tier list.

A share, a download or a share the fan closes without posting SHALL leave the fan on the Tier view, whatever the fan's onboarding story: onboarding forces no navigation (stories/complete-onboarding), and the Timetable stays on the bottom navigation.

#### Scenario: The list view offers no share
- **WHEN** a fan is on the list view
- **THEN** neither the page header nor the list offers to share the tier list

#### Scenario: Share from the Tier view
- **WHEN** a fan on the Tier view with 3 artists under NEARBY taps 「この Tier 表を Share」
- **THEN** the device's share sheet receives the tier list image of those 3 artists, `#遠征Tier表` and the Welcome address with `utm_campaign=tier`, and no preview is shown

#### Scenario: Share after a move
- **WHEN** a fan moves an artist from NEARBY to AWAY, presses Done and then taps the button
- **THEN** the shared image shows that artist under AWAY

#### Scenario: Everyone kept off the image
- **WHEN** every followed artist is under 「画像に載せない」
- **THEN** the button under the rows is disabled

#### Scenario: Edit mode
- **WHEN** the fan chooses Edit on the Tier view
- **THEN** the Tier view in edit mode shows no share button

#### Scenario: Browser that cannot share files
- **WHEN** a fan taps the button in a desktop browser that cannot share files
- **THEN** the tier list image is downloaded

#### Scenario: The image cannot be made
- **WHEN** making the image fails
- **THEN** My Artists says the image could not be made and offers to try again, and the button stays disabled

#### Scenario: The tier share is reported
- **WHEN** a guest with 8 artists in the rows and 2 kept off the image completes the share
- **THEN** one tier list share event with the outcome completed, 8 artists and 2 kept off is sent, and no share preview event

### Requirement: The tier list image

The tier list image SHALL show three rows, AWAY, NEARBY and HOME in this order, each headed by a band in its level colour holding the level's name and its caption (AWAY 「全国どこでも」, NEARBY 「周辺まで」, HOME 「HOMEエリアなら」), and the artists in that row of the Tier view as cards filled with their colours, their names in white with the halo of design-tokens "Artist colours". As in the Tier view, a card SHALL be as wide as its name needs, all cards SHALL be the same height, and the cards of a row SHALL be placed from the left in the Tier view's order, continuing on the next line when the next card does not fit. It SHALL NOT show an artist under 「画像に載せない」. It SHALL show at most 30 artists, taken from AWAY first, then NEARBY, then HOME, and say how many more there are when it leaves any out. The rows SHALL be equal in height until one holds more artists than fit, and only then SHALL that row take height from the others. No name SHALL overlap another or be drawn in type smaller than 24 px on the 1080 px wide image; a name too wide for its row at that size SHALL be cut with 「…」. It SHALL carry the app's name above the title 「好きなアーティストのためなら どこまで行く?」, and no hashtag, closing line or address: the hashtag goes into the text of the post (global/share-preview), and the address is the post's link. The image SHALL contain no photograph of an artist.

#### Scenario: Rows follow the Tier view
- **WHEN** a fan has Vaundy under AWAY, King Gnu under NEARBY, sumika under HOME, Ado at Watch and Yorushika at Away kept under 「画像に載せない」
- **THEN** the image shows Vaundy under AWAY, King Gnu under NEARBY and sumika under HOME, and neither Ado nor Yorushika

#### Scenario: Nothing below the rows
- **WHEN** a fan shares a tier list of 8 artists
- **THEN** the image shows no `#遠征Tier表`, no 「君はどこまで行く?」 and no `liverty-music.app`, and the HOME row ends where those lines began

#### Scenario: More artists than fit
- **WHEN** a fan has 34 artists under NEARBY and none elsewhere
- **THEN** the image shows 30 of them and says 4 more

#### Scenario: Cards follow their names
- **WHEN** a fan shares a tier list with Ado and ずっと真夜中でいいのに。 under NEARBY
- **THEN** the image shows the card of ずっと真夜中でいいのに。 wider than that of Ado, both the same height, in the Tier view's order

### Requirement: Raising a hype level flashes the artist's colour

When the fan raises an artist's hype level with the 🔥 dots of the list view (moves it towards Away), a burst of light in the artist's stable colour SHALL spread from the chosen dot and fade out within 600 ms. The burst SHALL NOT move the row or any control; a prompt card that comes back with the hype change (global/prompt-card "One prompt card at the top of the list") still takes its place at the top of the list. Lowering a level SHALL NOT flash. The burst SHALL play after the change is shown, so a failed save that reverts the level shows the revert, not a second burst. Under reduced motion no burst SHALL play. A move in the Tier view ("Moving an artist in the Tier view") has no dot and SHALL NOT flash.

#### Scenario: Raising to Away
- **WHEN** the fan, with no closed prompt card to bring back, moves an artist from Home to Away
- **THEN** a burst in the artist's colour spreads from the Away dot and is gone within 600 ms, and the row does not move

#### Scenario: Raising brings back a closed prompt card
- **WHEN** a guest who closed the sign-up card moves an artist from Home to Away
- **THEN** the sign-up card is the first item of the list again, and the burst spreads from the artist's Away dot where the dot now is

#### Scenario: Lowering
- **WHEN** the fan moves an artist from Away to Near
- **THEN** no burst plays

#### Scenario: Reduced motion
- **WHEN** the fan raises a level while `prefers-reduced-motion: reduce` is active
- **THEN** no burst plays

### Requirement: Edit mode in the Tier view

The Tier view SHALL have an edit mode of its own, entered by choosing "編集" / "Edit" in the action menu while the Tier view is shown and left by pressing the "完了" / "Done" bar. Outside edit mode the Tier view SHALL be for looking: a swipe that starts on a card SHALL scroll the view, and a tap on a card SHALL neither select nor move it. In edit mode an artist SHALL be moved as "Moving an artist in the Tier view" states, and the Share button and the swap tile SHALL be hidden. While in edit mode the action menu SHALL NOT be shown; it SHALL be shown again when edit mode ends. Edit mode in the Tier view SHALL offer no unfollow: unfollowing is done in the list view's edit mode. Edit mode SHALL NOT be kept across navigation: a fan who leaves My Artists in edit mode SHALL find the Tier view outside edit mode on return.

#### Scenario: Swiping over cards scrolls
- **WHEN** a fan with 40 artists under NEARBY puts a finger on a card of the Tier view outside edit mode and swipes up
- **THEN** the view scrolls and the card stays in its row

#### Scenario: Tapping a card outside edit mode
- **WHEN** a fan taps a card of the Tier view outside edit mode and then taps the AWAY row
- **THEN** no card is selected and no artist moves

#### Scenario: Entering edit mode on the Tier view
- **WHEN** a fan on the Tier view chooses Edit in the action menu
- **THEN** the Tier view stays on screen in edit mode, the Done bar is shown, and the Share button, the swap tile and the action menu are hidden

#### Scenario: Leaving edit mode
- **WHEN** the fan presses Done
- **THEN** the Done bar is hidden, the Share button, the swap tile and the action menu are shown again, and a swipe on a card scrolls the view

#### Scenario: Edit mode is not kept
- **WHEN** a fan leaves My Artists while the Tier view is in edit mode and later opens My Artists on the Tier view
- **THEN** the Tier view is outside edit mode

### Requirement: Rows become drop targets while an artist is moved

From the moment a fan in the Tier view's edit mode starts dragging a card or selects an artist by tapping it, until the artist is moved, the drag ends elsewhere, the selection ends or edit mode ends, the Tier view SHALL show its four rows as drop targets: every card other than the one being moved SHALL be hidden, and each row SHALL become one drop target holding the row's name, so that AWAY, NEARBY, HOME and 「画像に載せない」 are all on the screen together, whatever the scroll position and however many artists the fan follows. The four drop targets SHALL share the height of the visible area equally, each at least 64 px and at most 120 px tall and as wide as the row, and SHALL keep the row's name as its accessible name. From the start of the move every drop target SHALL look like a place to drop: its border dashed in its row's colour and its inside tinted with that colour. During a move the band SHALL show the row's name, its push caption SHALL be hidden, and, in the source row of a tap selection only, the selected card SHALL follow the name; the row the artist comes from SHALL be marked as its current row, and a tap on it SHALL move nothing. A dragged card SHALL stay under the finger while the rows change. A card selected by tap SHALL stay visible, selected, in its own row's band after the row's name, cut with 「…」 when its name is longer than the space left; a tap on it SHALL end the selection. While a card is dragged over a drop target, the target SHALL fill with its row's colour and show, where the card will land, an outline of the card's size, to show that a drop there moves the artist. The dragged card SHALL be raised above the page (a shadow, slightly enlarged) and SHALL NOT be rotated. When the move ends without a drop on another row, the rows and the cards SHALL return as they were, at the scroll position they had. The change of the rows SHALL be animated; with a reduced-motion preference it SHALL happen at once.

#### Scenario: A row out of view is reached
- **WHEN** a fan in edit mode with 60 artists under NEARBY has scrolled to the end of NEARBY and starts dragging the last card
- **THEN** the other cards are hidden, AWAY, NEARBY, HOME and 「画像に載せない」 are all on the screen as drop targets, and dropping the card on AWAY puts the artist under AWAY with its hype level Away

#### Scenario: Selecting by tap shows the drop targets
- **WHEN** a fan in edit mode taps Vaundy under NEARBY
- **THEN** the other cards are hidden, the four rows are shown as drop targets with NEARBY marked as Vaundy's row
- **WHEN** the fan taps 「画像に載せない」
- **THEN** Vaundy is under 「画像に載せない」 with its level Nearby, its hype level is unchanged, and the rows and cards return

#### Scenario: Dropping nowhere
- **WHEN** a fan scrolled to the middle of NEARBY drags a card and lifts the finger outside every row
- **THEN** no artist moves, and the rows and cards return at the scroll position they had

#### Scenario: Drop targets on a small screen
- **WHEN** a fan starts dragging a card on a 320 × 568 px screen
- **THEN** the four drop targets and the Done bar are all on the screen, each target at least 64 px tall, and no row name is cut off

#### Scenario: Tap selection on a small screen
- **WHEN** a fan on a 320 × 568 px screen taps the card 「ずっと真夜中でいいのに。」 under NEARBY
- **THEN** the four drop targets and the Done bar are all on the screen, the selected card is shown in NEARBY's band after the name NEARBY, cut with 「…」 if it does not fit, and no row name is cut off
- **WHEN** the fan taps the selected card
- **THEN** the selection ends and the rows and cards return at the scroll position they had

#### Scenario: Reduced motion
- **WHEN** a fan with `prefers-reduced-motion: reduce` starts dragging a card
- **THEN** the rows become drop targets at once, with no animation
