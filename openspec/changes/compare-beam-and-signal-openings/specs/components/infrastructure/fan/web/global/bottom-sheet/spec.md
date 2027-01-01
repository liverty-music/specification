## MODIFIED Requirements

### Requirement: A bottom sheet's backdrop on entry

The backdrop of a sheet that cannot be dismissed SHALL fade in over the `md.sys.motion.duration.medium4` duration (400 ms); a dismissable sheet's backdrop follows the scroll position.

#### Scenario: Backdrop of a sheet that cannot be dismissed

- **WHEN** a bottom sheet with `dismissable` set to `false` opens
- **THEN** its backdrop fades in over 400 ms

### Requirement: A closing sheet slides away and leaves the page usable

A closing sheet SHALL slide down off the screen, or go at once with reduced motion. While it slides, the page behind SHALL already take taps and focus, and a touch on it ends the slide at once. A closed sheet does not come back when the page is scrolled.

#### Scenario: It slides out

- **WHEN** a sheet is closed
- **THEN** it slides down until it is off the screen and only then is gone

#### Scenario: The page clears with the swipe

- **WHEN** the fan swipes a dismissable sheet down
- **THEN** the dimming fades with it

#### Scenario: Smooth unless motion is reduced

- **WHEN** a sheet is closed with reduced motion
- **THEN** it is gone at once

#### Scenario: A tap while it closes

- **WHEN** the fan taps the page while a sheet is sliding away
- **THEN** the tap reaches what is under it

#### Scenario: Opened again while closing

- **WHEN** the fan or the screen opens a sheet again while it is sliding away
- **THEN** the sheet opens

#### Scenario: A touch ends the slide

- **WHEN** the fan touches the page while a sheet is sliding away
- **THEN** the sheet is gone at once

#### Scenario: It does not come back

- **WHEN** a sheet has closed and the fan scrolls the page up
- **THEN** the sheet does not reappear
