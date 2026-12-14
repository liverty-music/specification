## ADDED Requirements

### Requirement: A tab's state layer sits inside its pill

A navigation tab SHALL show its hover, focus and pressed state layers only inside the 56 × 32 px pill area behind its icon, with the pill's fully rounded shape, as Material 3's navigation bar does (`md.comp.nav-bar.item.active.hovered.state-layer.opacity` 0.08 for hover, the shared pressed opacity while pressed); the rest of the tab, its label included, SHALL show no state layer. On an unselected tab the state layer SHALL appear in the pill's place without the pill's fill. A hover state layer SHALL appear only on a device whose primary pointer can hover, so a tap on a touch screen leaves no layer behind after the finger lifts. The tab's touch target SHALL stay the whole tab.

#### Scenario: Pressing a tab on a phone
- **WHEN** the fan presses the My Artists tab on a touch screen
- **THEN** a rounded state layer appears in the 56 × 32 px area behind the icon, and nothing is drawn over the rest of the tab
- **AND** once the finger lifts, no state layer stays on the tab

#### Scenario: Hovering a tab with a mouse
- **WHEN** a mouse pointer rests over an unselected tab
- **THEN** a rounded state layer at 8% opacity appears behind its icon only

#### Scenario: Tap anywhere in the tab
- **WHEN** the fan taps the tab's label
- **THEN** the tab is selected

### Requirement: The bar keeps a centre slot and a notch around the action menu

The navigation bar SHALL keep a centre slot between its second and third tabs on every route where it is shown, so that the four tabs stay at the same positions on every route. While the action menu is shown, the bar SHALL cut a notch around the action menu in its top edge at the centre slot, including while the action menu is sunk under a snack bar (see action menu Menu), so that the sunk action menu reads as resting in its socket. While the action menu is not shown, the bar SHALL show no notch and the centre slot SHALL stay empty.

#### Scenario: Route with action menu actions
- **WHEN** the timetable is displayed and the action menu is shown
- **THEN** the bar's top edge SHALL have a notch around the action menu at the centre slot

#### Scenario: Tickets shows the action menu
- **WHEN** the Tickets route is displayed
- **THEN** the action menu is shown with the Settings item (see action menu Menu)
- **AND** the bar's top edge SHALL have a notch around it

#### Scenario: Route without action menu actions
- **WHEN** the Settings route is displayed and the launcher has no item
- **THEN** the bar's top edge SHALL be straight, with no notch
- **AND** the centre slot SHALL be empty

#### Scenario: action menu sunk under a snack bar
- **WHEN** the timetable is displayed with the action menu shown while a snack bar is open
- **THEN** the action menu SHALL rest sunk in the centre slot
- **AND** the bar's top edge SHALL keep the notch around it

#### Scenario: Tabs do not move between routes
- **WHEN** the user moves from the timetable (action menu shown) to Settings (action menu hidden)
- **THEN** each of the four tabs SHALL stay at the same horizontal position

## REMOVED Requirements

### Requirement: Centre slot and notch around the action menu
**Reason**: Rewritten under a new name, because scenarios that named the removed bottom banners are dropped or renamed.
**Migration**: See "The bar keeps a centre slot and a notch around the action menu" in this spec.
