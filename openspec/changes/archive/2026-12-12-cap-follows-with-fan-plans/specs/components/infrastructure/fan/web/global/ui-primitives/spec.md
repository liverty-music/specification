## MODIFIED Requirements

### Requirement: One list item

Every row of a list in the fan app that shows an icon, a label, an optional line of supporting text and an optional caret, such as the rows of Settings and of the Concerts view's filter sheet, SHALL be the same list item, in the Material 3 layout: at least 56 px tall, 16 px of space at both ends, a 24 px leading icon, the label in the body-large style and the supporting text under it in the body-medium style. A setting's current state (the language, the plan, the area) SHALL be the row's supporting text, so it reads as part of the row and is never set smaller than a line of description. The list item SHALL NOT have a separate value at the trailing edge: Material 3 sets that place in the label-small style, which is meant for meta text such as a count. A row without an icon SHALL keep the leading place, so labels line up. Supporting text that does not fit on one line SHALL wrap and be shown whole, except in a row that asks for one line cut with an ellipsis (rows told apart by their first words, such as the namesakes of Discovery's sheet). A row that does something on tap SHALL be a button or a link, with a state layer.

#### Scenario: Settings row and filter row match

- **WHEN** a Settings row with an icon, a current state and a caret is compared with a Concerts view's filter row
- **THEN** both have the same height, the same space at both ends and the same text styles

#### Scenario: A setting's current state

- **WHEN** a Settings row shows the fan's current language
- **THEN** the language is a line under the row's label, in the body-medium style
- **AND** no text is set at the trailing edge beside the caret

#### Scenario: Long value

- **WHEN** a row's current state is too long to fit on one line
- **THEN** it wraps and is shown whole under the label

#### Scenario: Long label

- **WHEN** a row's label, such as the fan's own name, is longer than the row and the row also has a current state
- **THEN** the label wraps onto more lines and the state is shown whole

#### Scenario: Row with two lines

- **WHEN** a row also has a line of supporting text in the body-medium style
- **THEN** the row grows to fit it and stays a single target
