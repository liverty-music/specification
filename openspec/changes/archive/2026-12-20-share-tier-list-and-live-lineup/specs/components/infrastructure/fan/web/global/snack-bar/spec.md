## ADDED Requirements

### Requirement: Snack bars sit above My Artists' swap tile

While My Artists shows its swap tile (the tile that switches between the list view and the Tier view), a snack bar SHALL place its bottom edge one `space-3xs` step above the swap tile's top edge, the same step as above Discovery's swap tile. The swap tile SHALL stay where it was and stay tappable.

#### Scenario: My Artists' swap tile stays in place
- **WHEN** a snack bar opens on My Artists while the swap tile is shown
- **THEN** the snack bar's bottom edge SHALL sit one `space-3xs` step above the swap tile's top edge
- **AND** the swap tile SHALL stay where it was and stay tappable
