## REMOVED Requirements

### Requirement: Filter sheet initializes selection from followed artists

**Reason**: The sheet does not do this: it opens with the applied filter.

**Migration**: "The filter sheet narrows the list to the chosen artists".

## ADDED Requirements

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
