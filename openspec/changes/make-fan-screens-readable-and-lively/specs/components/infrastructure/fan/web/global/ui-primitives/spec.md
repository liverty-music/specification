## MODIFIED Requirements

### Requirement: One list item

Every row of a list in the fan app that shows an icon, a label, an optional value and an optional caret, such as the rows of Settings and of the Concerts view's filter sheet, SHALL be the same list item, in the Material 3 layout: at least 56 px tall, 16 px of space at both ends, a 24 px leading icon, the label in the body-large style, and the value in the label-small style. A row without an icon SHALL keep the leading place, so labels line up. A value that does not fit beside its label SHALL move under the label and wrap, so it is never cut off. A row that does something on tap SHALL be a button or a link, with a state layer.

#### Scenario: Settings row and filter row match

- **WHEN** a Settings row with an icon, a value and a caret is compared with an Concerts view's filter row
- **THEN** both have the same height, the same space at both ends and the same text styles

#### Scenario: Long value

- **WHEN** a row's value is too long to fit
- **THEN** the value is shown whole under the label

#### Scenario: Long label

- **WHEN** a row's label, such as the fan's own name, is longer than the row and the row also has a value
- **THEN** the label wraps onto more lines and the value is shown whole

#### Scenario: Row with two lines

- **WHEN** a row also has a line of supporting text in the body-medium style
- **THEN** the row grows to fit it and stays a single target
