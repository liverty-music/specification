## REMOVED Requirements

### Requirement: Animated selection state

**Reason**: The selected bottom-nav tab no longer morphs its corner radius: it shows a pill behind its icon that is round from its first frame, so the requirement and its scenario "Selecting a nav tab springs into state" no longer hold.
**Migration**: "Selection controls show their selected state" holds the same filter-chip and state-driven scenarios, with the nav tab's scenario rewritten as "Selecting a nav tab shows its pill".

## ADDED Requirements

### Requirement: Selection controls show their selected state

Selection controls (bottom-nav tabs, filter chips) SHALL show their selected state driven by a real
selection attribute (not hover), with a reduced-motion fallback. The selected bottom-nav tab SHALL show a
pill behind its icon, the Material 3 active indicator, which spans the icon only and leaves the label
outside it, and the pill SHALL be round from its first frame: no tab SHALL animate its corner radius, and
nothing SHALL be drawn along a tab's top edge. Filter chips SHALL NOT shape-morph — a Material 3 chip keeps
its shape in every state; instead a chip signals selection with the `secondary-container` fill and a
leading checkmark.

#### Scenario: Selecting a nav tab shows its pill

- **WHEN** a user selects a navigation tab
- **THEN** a pill appears behind the selected tab's icon, round from its first frame, and the tab's label takes the selected color and weight
- **AND** the tab's own corner radius does not change, and no line is drawn along its top edge

#### Scenario: Selecting a filter chip is clearly signalled without a shape morph

- **WHEN** a user selects a filter chip
- **THEN** the chip takes its selected treatment via the `secondary-container` fill and a leading checkmark
  (its shape is unchanged), avoiding a radius tween

#### Scenario: Selection is driven by state, not hover

- **WHEN** the selected treatment is evaluated
- **THEN** it reflects the actual selected/`aria`-state attribute and does not trigger on hover alone
