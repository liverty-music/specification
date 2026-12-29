## REMOVED Requirements

### Requirement: SVG Icon Component
**Reason**: It described a custom element. What a fan sees, the sizes and the colour of an icon, is a design rule.
**Migration**: design-tokens "Icons come in shared sizes and take the text colour"; the element is recorded in design.md.

### Requirement: State Placeholder Component
**Reason**: It described a custom element and its slot.
**Migration**: "An empty screen or section says so in its place".

### Requirement: The danger and on-container button variants
**Reason**: One of its scenarios compares a catalog with a screenshot, which is a test method, not something a fan sees.
**Migration**: "Destructive actions and buttons on coloured surfaces have their own variants"; the screenshot test is recorded in design.md.

## ADDED Requirements

### Requirement: An empty screen or section says so in its place

A screen or section of the fan app that has nothing to show SHALL say so where the content would be, in one centred column. It MAY show an icon, 40 px large, above the words, and under them what the fan can do next, such as a button or a link.

#### Scenario: A message with an icon

- **WHEN** an empty screen has an icon for its message
- **THEN** the icon is shown 40 px large with the words under it, centred in the content's place

#### Scenario: A message without an icon

- **WHEN** an empty screen or section has no icon
- **THEN** only its words and controls are shown, and no space is kept for an icon

#### Scenario: A message that offers what to do next

- **WHEN** the fan can do something about the empty screen
- **THEN** the title, the text and the button or link are shown in the same column, in that order

### Requirement: Destructive actions and buttons on coloured surfaces have their own variants

The danger and on-container variants of the shared button style SHALL be as follows:

- **danger**: a solid red fill with white text, for destructive actions.
- **on-container**: a translucent white fill with a white border, for a button placed on a coloured surface such as a snack bar.

#### Scenario: Destructive action
- **WHEN** a button cancels an entry or deletes data
- **THEN** it SHALL be rendered in the danger variant

#### Scenario: Button on a coloured surface
- **WHEN** a button is placed on a snack bar with a coloured or gradient fill
- **THEN** it SHALL be rendered in the on-container variant with a translucent white fill and a white border at least 1.5px wide

## MODIFIED Requirements

### Requirement: Circular Progress Indicator

While the fan app or the organizer console waits and cannot say how far it is, it SHALL show an indeterminate Material 3 circular progress indicator: an arc that grows, shrinks and rotates on a circular track. The indicator SHALL come in two sizes, 48 px (default) and 24 px for use inside a button, with a 4 px stroke at 48 px and a 3 px stroke at 24 px. The arc SHALL use the `primary` color role of the surrounding app unless the parent sets another color.

#### Scenario: Inside a button

- **WHEN** a button is pending
- **THEN** a 24 px indicator with a 3 px arc in the button's content color is shown, and the button keeps its size

#### Scenario: Identity verification in progress

- **WHEN** the fan app's identity verification callback screen waits for the result
- **THEN** it shows the indicator with the waiting message

### Requirement: The circular progress indicator is exposed as a named progressbar

Assistive technology SHALL be told that the circular progress indicator is a progress bar, named with the localized word for loading unless the screen gives it another name, and with no value while the wait cannot be measured.

#### Scenario: Default rendering

- **WHEN** a screen shows the indicator without asking for a size or a name
- **THEN** a 48 px indeterminate circular indicator with a 4 px arc in the `primary` color is shown, exposed as a progressbar named for loading

### Requirement: The circular progress indicator only rotates under reduced motion

Under `prefers-reduced-motion: reduce` the circular progress indicator SHALL stop growing and shrinking and rotate at most once every 2 seconds.

#### Scenario: Reduced motion

- **WHEN** `prefers-reduced-motion: reduce` is active
- **THEN** the arc keeps a fixed length and turns at most once every 2 seconds
