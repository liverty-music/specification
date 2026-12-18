## ADDED Requirements

### Requirement: Snack bars sit above the bottom navigation and any floating control

Every snack bar, whatever its severity or sender, SHALL be placed at the bottom of the screen with its bottom edge one `space-s` step above the top of the bottom navigation bar and the bottom safe-area inset. While a screen shows a control floating over its bottom edge (the swap tile of Discovery or My Artists, or the Done bar of My Artists' edit mode), the snack bar SHALL sit one `space-3xs` step above that control instead, and the control SHALL NOT move. The action menu stays sunk in the navigation bar in all cases (see action menu Menu).

#### Scenario: No floating control
- **WHEN** a snack bar opens and the screen shows no control floating over its bottom edge
- **THEN** the gap between the snack bar's bottom edge and the navigation bar's top edge SHALL be one `space-s` step (16px)

#### Scenario: Same placement for every severity
- **WHEN** an info, warning and error snack bar are each shown in turn under the same conditions
- **THEN** all three SHALL occupy the same vertical position

#### Scenario: A floating control stays in place
- **WHEN** a snack bar opens on Discovery while the swap tile is shown
- **THEN** the snack bar's bottom edge SHALL sit one `space-3xs` step above the swap tile's top edge
- **AND** the swap tile SHALL stay where it was and stay tappable

#### Scenario: The Done bar of edit mode stays tappable
- **WHEN** a snack bar opens on My Artists in edit mode
- **THEN** the snack bar's bottom edge SHALL sit one `space-3xs` step above the Done bar's top edge
- **AND** a tap at the centre of the Done button SHALL reach the Done button

## REMOVED Requirements

### Requirement: Snack bars sit above the bottom navigation and any banner
**Reason**: No bottom banner exists any more.
**Migration**: See "Snack bars sit above the bottom navigation and any floating control" in this spec.
