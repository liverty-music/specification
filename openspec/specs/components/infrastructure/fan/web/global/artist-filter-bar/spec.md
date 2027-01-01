# Artist Filter Bar

## Purpose

Provides the artist selection filter sheet used to narrow the concert list to chosen artists and offering a ticket-journey status facet to authenticated users.

## Requirements

### Requirement: Journey-status facet in the filter sheet
The filter bottom sheet SHALL present a ticket-journey-status facet as a multi-select chip group, in addition to the artist facet. Statuses SHALL be ordered in journey-flow order with a visual break separating the process phase (`tracking`, `applied`) from the outcome phase (`unpaid`, `paid`, `lost`). Each chip SHALL derive its label, icon, and hue from the journey status presentation ("A journey status looks the same everywhere", route/timetable).

#### Scenario: Facet rendered as its own section
- **WHEN** the filter sheet opens for an authenticated user
- **THEN** the journey-status facet SHALL be rendered as a `<section>` with its own `<h*>` heading, and the chip list SHALL carry `aria-labelledby` referencing that heading

#### Scenario: Status ordering with process/outcome break
- **WHEN** the journey facet is rendered
- **THEN** `tracking` and `applied` SHALL appear first as the process phase
- **AND** a visual break SHALL separate them from the outcome phase `unpaid`, `paid`, `lost` in that order

#### Scenario: Chip selected state
- **WHEN** the user taps a status chip
- **THEN** the chip SHALL fill with that status's semantic hue and indicate selection
- **AND** the unselected chips SHALL remain as neutral outlines that still carry the status icon and label

#### Scenario: Pre-selecting the current journey filter
- **WHEN** the sheet opens while a journey filter is active
- **THEN** the currently filtered statuses SHALL be pre-selected

#### Scenario: Confirming clears or sets the journey filter
- **WHEN** the user changes the status selection and confirms
- **THEN** the active journey filter SHALL be updated to the selected set (empty selection clears the journey filter)

#### Scenario: Clear all covers the journey facet
- **WHEN** the user taps the sheet "全て解除" (Clear all) button
- **THEN** pending journey-status selections SHALL be cleared together with the pending artist selections

### Requirement: Journey facet visible to authenticated users only
The journey-status facet SHALL be rendered only when the user is authenticated. Unauthenticated (guest) users SHALL NOT see the journey facet, and the `journey` query parameter SHALL have no effect for them.

#### Scenario: Authenticated user sees the journey facet
- **WHEN** an authenticated user opens the filter sheet
- **THEN** the journey-status facet SHALL be present in the sheet

#### Scenario: Guest does not see the journey facet
- **WHEN** an unauthenticated (guest) user opens the filter sheet
- **THEN** the journey-status facet SHALL NOT be rendered (absent from the DOM and accessibility tree)
- **AND** the artist facet SHALL still be available

#### Scenario: Sign-in mid-session reveals the facet
- **WHEN** a guest signs in while on the timetable
- **THEN** the journey-status facet SHALL become available without a full page reload

### Requirement: The filter sheet narrows the list to the chosen artists

Choosing the filter in the action menu SHALL open a sheet listing the followed artists that have upcoming concerts, with the applied filter already chosen. Confirming applies the choice and closes the sheet; confirming with nothing chosen clears the filter.

#### Scenario: Opening the filter sheet

- **WHEN** the fan chooses the filter in the action menu
- **THEN** the sheet opens with the artists as chips and the menu closes

#### Scenario: The applied filter is chosen

- **WHEN** the sheet opens while a filter is applied
- **THEN** those artists are chosen

#### Scenario: Confirming selection

- **WHEN** the fan chooses artists and confirms
- **THEN** the list shows those artists and the sheet closes

#### Scenario: Confirming empty selection

- **WHEN** nothing is chosen and the fan confirms
- **THEN** the list is not filtered

### Requirement: Clear all empties the filter sheet

A 「全て解除」 button at the end of the sheet's heading SHALL clear every choice in the sheet, the date included, without applying it. It is disabled while there is nothing to clear.

#### Scenario: Clear all pending selections

- **WHEN** the fan taps 「全て解除」 with something chosen
- **THEN** every choice is cleared and nothing is applied until confirmed

#### Scenario: Nothing to clear

- **WHEN** nothing is chosen and the date is today
- **THEN** 「全て解除」 is disabled

### Requirement: Artists are offered by their upcoming concerts

Each artist chip SHALL start with the number of that artist's upcoming concerts in the loaded Timetable, most first and by name on a tie. An artist with none is not listed. Choosing does not change the numbers.

#### Scenario: Artist chip shows upcoming-concert count

- **WHEN** a chip is shown
- **THEN** it starts with the artist's number of upcoming concerts

#### Scenario: Chips ordered by concert count descending

- **WHEN** the chips are listed
- **THEN** they are ordered by that number, ties by name

#### Scenario: Zero-concert artists hidden

- **WHEN** a followed artist has no upcoming concert
- **THEN** the artist is not listed

#### Scenario: Counts stable while filtering

- **WHEN** the fan chooses artists or statuses
- **THEN** the numbers stay the same

### Requirement: An artist chip shows its choice and keeps a long name inside

A chosen artist chip SHALL show a leading checkmark and a filled background. A name longer than the row ends in an ellipsis, and the chip is still named with the whole name.

#### Scenario: A chosen artist chip

- **WHEN** the fan taps an artist chip
- **THEN** it shows a checkmark and the filled background

#### Scenario: A long artist name is truncated

- **WHEN** an artist name is longer than a row on a 320 px phone
- **THEN** the chip stays inside the row, ends in an ellipsis and is named with the whole name
