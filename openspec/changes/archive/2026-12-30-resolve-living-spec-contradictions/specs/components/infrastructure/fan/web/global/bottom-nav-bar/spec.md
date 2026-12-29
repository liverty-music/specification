## MODIFIED Requirements

### Requirement: The bar keeps a centre slot and a notch around the action menu

The navigation bar SHALL keep a centre slot between its second and third tabs on every route where it is shown, so that the four tabs stay at the same positions on every route. While the action menu is shown, the bar SHALL cut a notch around the action menu in its top edge at the centre slot, including while the action menu is sunk under a snack bar (see action-menu "The action menu yields to a snack bar"), so that the sunk action menu reads as resting in its socket.

#### Scenario: Route with action menu actions
- **WHEN** the timetable is displayed and the action menu is shown
- **THEN** the bar's top edge SHALL have a notch around the action menu at the centre slot

#### Scenario: Tickets shows the action menu
- **WHEN** the Tickets route is displayed
- **THEN** the action menu is shown with the Settings item (see action-menu "The launcher ends with Settings on the tab pages")
- **AND** the bar's top edge SHALL have a notch around it

#### Scenario: action menu sunk under a snack bar
- **WHEN** the timetable is displayed with the action menu shown while a snack bar is open
- **THEN** the action menu SHALL rest sunk in the centre slot
- **AND** the bar's top edge SHALL keep the notch around it

#### Scenario: Tabs do not move between routes
- **WHEN** the user moves from the timetable (action menu shown) to Settings (action menu hidden)
- **THEN** each of the four tabs SHALL stay at the same horizontal position
