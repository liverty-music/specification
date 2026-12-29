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

When the Timetable, My Artists or the Concerts view has nothing to show, it SHALL say so where the content would be, in one centred column: a 40 px icon, a title and supporting text, and under them a button or link where the fan can do something about it.

#### Scenario: An empty screen's message

- **WHEN** one of these screens has nothing to show
- **THEN** the icon, the title and the text are centred in the content's place, the icon 40 px large

#### Scenario: A message that offers what to do next

- **WHEN** the fan can do something about the empty screen
- **THEN** the button or link is shown in the same column, under the text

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

### Requirement: A screen that fails to load shows one page error

When a screen of the fan app cannot load what it shows, it SHALL show one page error in that content's place: centred in one column, with a 40 px information icon, the screen's message (and its title, where the screen has one) and at most one action, such as retrying or going back. It SHALL be announced as an alert and SHALL NOT show the error's own text. An error that belongs to one control or one form, such as a refused payment card, stays beside that control and is not a page error.

#### Scenario: A screen that fails to load

- **WHEN** a screen's content fails to load
- **THEN** its title, message and action are centred in one column, the action below the text
