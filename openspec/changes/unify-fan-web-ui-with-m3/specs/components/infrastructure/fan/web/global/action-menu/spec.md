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
