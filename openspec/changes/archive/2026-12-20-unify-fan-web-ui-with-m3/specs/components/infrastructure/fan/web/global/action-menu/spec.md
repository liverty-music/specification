## MODIFIED Requirements

### Requirement: The launcher ends with Settings on the tab pages

On the pages of the four navigation tabs (Home, Discover, My Artists, Tickets), the launcher SHALL offer a Settings item (icon and the label 「設定」 / "Settings") after the actions the page contributes, as the item farthest from the action menu along the arc. Choosing Settings SHALL close the launcher and display the Settings route. While the fan is offered installing (home-screen-install, "Who is offered installing"), the launcher SHALL also offer an item 「ホーム画面に追加」 / "Add to home screen" with the add-to-home-screen icon, directly before Settings; choosing it SHALL close the launcher and start installing as home-screen-install "Installing by platform" describes. The launcher SHALL NOT offer the Settings item on any other route, including Settings itself. The Settings item is the only way into Settings from the tab pages.

#### Scenario: Settings is the last item on the timetable

- **WHEN** the timetable is displayed to a fan who is not onboarding and is not offered installing, and the fan opens the launcher
- **THEN** the items are, from the action menu outward, the beam toggle, the filter, help and Settings

#### Scenario: Settings is the only item on Tickets

- **WHEN** the Tickets route is displayed to a fan who is not offered installing
- **THEN** the action menu is shown
- **AND** opening it offers Settings as its only item

#### Scenario: Choosing Settings

- **WHEN** the fan chooses Settings in the launcher
- **THEN** the launcher closes and the Settings route is displayed

#### Scenario: No Settings item outside the tabs

- **WHEN** the Settings route, a Concert page or an order detail is displayed
- **THEN** the launcher offers no Settings item

#### Scenario: Add to home screen before Settings

- **WHEN** a signed-in fan who is offered installing opens the launcher on the timetable
- **THEN** the items are, from the action menu outward, the beam toggle, the filter, help, 「ホーム画面に追加」 and Settings

#### Scenario: No install item once installed

- **WHEN** a fan opens the launcher in the app opened from the home screen
- **THEN** the launcher offers no 「ホーム画面に追加」 item

### Requirement: Single-tap disclosure of a labeled action list

A single tap on the action menu SHALL toggle the action arc: the contributed actions laid out
along an arc that follows the dominant thumb's sweep, with the action menu as the arc's tip.
For a right-handed user the arc SHALL start at the action menu and curve upward and to the
right in one sweep, along an arc of a circle that rises more than it widens, so that
each item sits higher and further right than the one before it. Neighbouring items' centres
SHALL be about 54px apart, whatever their number. The arc SHALL bend as far as the screen
allows: its last item up to 150px to the side of the action menu, never closer than 16px to the
screen's edge, and never past 56 degrees. The first contributed action SHALL sit closest to the action menu.
Long-press or gesture activation SHALL NOT be required. Every action item SHALL be
presented as a 48px circular icon **and** a short text label together; icon-only
items SHALL NOT be allowed. Each label SHALL be one line. It SHALL sit on the outer side of
its icon (away from the thumb) and turn with the arc: beside the icon where the arc starts,
and higher round the icon the further the arc has bent, so that neighbouring labels never
change place around their icons abruptly. No label SHALL overlap any other
item's icon or label. Every item SHALL
lie within the screen with at least a 16px margin. When collapsed, the action menu SHALL show
an equalizer glyph (three vertical bars of different heights) 32px tall; when
expanded it SHALL show a close (`×`) affordance.

#### Scenario: Tapping the action menu expands the action list

- **WHEN** the user taps the collapsed action menu
- **THEN** every contributed action SHALL be laid out along the arc, each item higher and further toward the dominant-hand side than the previous one
- **AND** the action menu glyph SHALL change from the equalizer glyph to a close (`×`) affordance

#### Scenario: Items sit close along a curved arc

- **WHEN** a fan opens the launcher with three to six items on a screen 320px to 390px wide
- **THEN** the centres of neighbouring items are 52px to 56px apart, the first one at most 64px from the action menu
- **AND** the last item lies at least 0.38px to the dominant-hand side of the action menu for each px it lies above it

#### Scenario: Tapping again collapses the list

- **WHEN** the arc is open and the user taps the action menu (now a close affordance)
- **THEN** the arc SHALL close and the glyph SHALL return to the equalizer glyph

#### Scenario: Tapping outside the arc only closes it

- **WHEN** the arc is open and the user taps a navigation tab or the page's own content outside the arc
- **THEN** the arc SHALL close
- **AND** the tap SHALL NOT navigate or activate what lies beneath

#### Scenario: Every item shows icon and label

- **WHEN** the action arc is open
- **THEN** each item SHALL render both an icon and a short text label
- **AND** no item SHALL be rendered as an icon alone

#### Scenario: Labels turn gradually with the arc

- **WHEN** the action arc is open with three to six items
- **THEN** each label SHALL sit a little higher around its icon than the label of the item before it
- **AND** from one item to the next, the label's place relative to its icon SHALL move at most 16px

#### Scenario: Labels never overlap icons

- **WHEN** the action arc is open with the timetable's three actions (beam toggle, filter, help)
- **THEN** no label's box SHALL intersect another item's icon or label box
- **AND** every item SHALL lie at least 16px inside the screen edges

#### Scenario: Items are comfortably tappable

- **WHEN** the action arc is open
- **THEN** each item's tappable area SHALL be at least 48px in both directions

#### Scenario: Labels are one line, diagonal high on the arc

- **WHEN** a fan opens the launcher with six items on a 320px wide screen
- **THEN** every label is one line inside the screen
- **AND** the labels of the items high on the arc sit diagonally above their icons

### Requirement: Material 3 Expressive expansion and spring motion

Opening and closing the launcher SHALL use physics-based (spring) motion rather than
a fixed linear ease: on open, each action item SHALL travel from the action menu along the
arc to its place with a springy, slightly overshooting motion while it fades in, in a
brief staggered sequence starting with the item closest to the action menu; on close, the
items SHALL travel back into the action menu. The glyph SHALL morph between the equalizer and
the close affordance, and the equalizer bars SHALL bounce once at the moment the
launcher opens. While the action menu is collapsed, the bars SHALL rise and fall gently without end, each over its own period of 3 to 5 seconds so they do not move in step, unless the Animation setting is off (route/settings "The fan can stop the decorative motion"). A scrim SHALL dim the page behind the open arc and SHALL take every tap outside the arc's items: such a tap SHALL only close the arc, never reach the page beneath. The action menu SHALL stay above the scrim as the close affordance.
All motion SHALL respect the `prefers-reduced-motion: reduce` user preference by
landing the same end state without overshoot, travel, stagger or bounce. The open
arc's items and labels SHALL be translucent surfaces with a light edge, and over any page
content behind them a label SHALL keep a contrast of at least 4.5:1 and an icon 3:1.

#### Scenario: Expansion uses spring motion

- **WHEN** the user opens the launcher
- **THEN** each item SHALL start at the action menu and travel along the arc to its place with a springy (overshooting) motion while fading in
- **AND** the items SHALL enter in a short staggered sequence, closest to the action menu first
- **AND** the glyph SHALL morph from the equalizer to the close affordance, the bars bouncing once

#### Scenario: Idle glyph sways

- **WHEN** the action menu is collapsed and Animation is on
- **THEN** the equalizer bars SHALL rise and fall slowly, out of step with one another

#### Scenario: Idle glyph is still

- **WHEN** the action menu is collapsed and Animation is off
- **THEN** the equalizer bars SHALL NOT move

#### Scenario: Reduced motion lands the end state without bounce

- **WHEN** the user has `prefers-reduced-motion: reduce` enabled
- **AND** the user opens or closes the launcher
- **THEN** the items SHALL appear in or disappear from their places without travel, overshoot, stagger or bounce
- **AND** the launcher SHALL remain fully functional

#### Scenario: Expanded panel keeps strong contrast

- **WHEN** the action arc is open
- **THEN** each label SHALL keep 4.5:1 and each icon 3:1 even over white content behind the scrim

## ADDED Requirements

### Requirement: The action menu yields to a snack bar

While any snack bar is open, the action menu SHALL sink into the navigation bar's centre slot so the snack bar can sit directly above the navigation bar without covering the action menu. Sunk, the action menu SHALL be 40px across and SHALL lie entirely within the navigation bar's height, and it SHALL stay tappable. When no snack bar is open, the action menu SHALL return to its normal size and position. The movement SHALL use spring motion and SHALL respect `prefers-reduced-motion: reduce` by landing the end state without overshoot.

#### Scenario: A snack bar opens
- **WHEN** a snack bar opens on a route where the action menu is shown
- **THEN** the action menu SHALL shrink to 40px across
- **AND** no part of the action menu SHALL extend above the navigation bar's top edge
- **AND** the action menu and the snack bar SHALL NOT overlap

#### Scenario: The sunk action menu still opens the actions
- **WHEN** a snack bar is open and the user taps the sunk action menu
- **THEN** the action arc SHALL open as it does from the normal action menu

#### Scenario: The last snack bar closes
- **WHEN** the last open snack bar closes
- **THEN** the action menu SHALL return to 56px across, protruding from the notch

### Requirement: One floating launcher in the thumb zone

The system SHALL render a single 56px circular floating action button (action menu),
horizontally centred on the screen, whose centre lies on the top edge of the bottom
navigation bar so that it protrudes from a notch cut into the bar, on every route
where the launcher has at least one item: an action the route contributes, or the
Settings item of the tab pages. The notch SHALL leave a gap of at least
6px around the action menu. The action menu SHALL be filled with the brand gradient (primary to
secondary) and SHALL carry a brand-coloured glow. The action menu SHALL be promoted to the
browser top layer (not stacked via `z-index`), so it stays above and receives taps
over any route content, including canvases. The action menu SHALL NOT cover any navigation
tab. The action menu SHALL be hidden whenever the navigation bar is hidden (e.g. landing
page, auth callback), when the launcher has no item, or while the displayed route
hides the launcher (My Artists in edit mode). While a
snack bar is open, the action menu SHALL sink into
the navigation bar (see "The action menu yields to a snack bar"). While a bottom sheet or the concert sheet is open, the action menu SHALL NOT be shown, so it never covers the sheet.

#### Scenario: action menu floats in the thumb zone above content

- **WHEN** a route where the launcher has at least one item is displayed
- **THEN** the action menu SHALL be horizontally centred, with its centre on the navigation bar's top edge
- **AND** the navigation bar SHALL show a notch around the action menu with a gap of at least 6px
- **AND** no navigation tab's icon or label SHALL be covered by the action menu

#### Scenario: action menu stays above the Discovery orb

- **WHEN** the Discovery route is displayed and the discovery orb extends behind the action menu
- **THEN** the action menu SHALL be in the browser top layer
- **AND** a tap at the action menu's centre SHALL reach the action menu, not the orb

#### Scenario: action menu hidden when navigation is hidden

- **WHEN** the current route hides the bottom navigation bar (landing page or auth callback)
- **THEN** the action menu SHALL NOT be rendered

#### Scenario: action menu hidden when no actions are contributed

- **WHEN** a route outside the four tabs that contributes zero actions is displayed (for example Settings)
- **THEN** the action menu SHALL NOT be rendered
- **AND** the navigation bar SHALL show no notch (see Bottom Nav Bar)

#### Scenario: action menu hidden while the route hides the launcher

- **WHEN** My Artists is in edit mode
- **THEN** the action menu SHALL NOT be rendered, although the Settings item would otherwise be offered
- **AND** the action menu SHALL be shown again when edit mode ends

#### Scenario: action menu hidden while a bottom sheet is open

- **WHEN** a bottom sheet or the concert sheet is open on a route where the launcher has at least one item
- **THEN** the action menu SHALL NOT be shown
- **AND** the action menu SHALL be shown again when the sheet closes

## REMOVED Requirements

### Requirement: The action menu yields to a snack bar or a bottom banner
**Reason**: No bottom banner exists any more; only a snack bar sinks the action menu.
**Migration**: See "The action menu yields to a snack bar" in this spec.

### Requirement: Global thumb-zone floating launcher
**Reason**: Rewritten under a new name, because scenarios that named the removed bottom banners are dropped or renamed.
**Migration**: See "One floating launcher in the thumb zone" in this spec.
