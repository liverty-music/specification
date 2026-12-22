## MODIFIED Requirements

### Requirement: Page header provides consistent visual styling
The `page-header` CE SHALL encapsulate the shared header styles: height, padding, bottom border, background color, and `<h1>` typography (font-family, size, weight, letter-spacing). The header SHALL be 64 px tall, not counting the top safe area, the height of Material 3's small app bar (`md.comp.app-bar.small.container.height`).

#### Scenario: Visual consistency across routes
- **WHEN** `page-header` is rendered in my-artists, settings, and tickets routes
- **THEN** all three headers share identical height (64 px), block padding (8 px), a 1 px bottom line in the `outline-variant` role drawn inside those 64 px, background (a gradient from the `surface-container` color role on the left to the brand primary at 8% opacity on the right), and `<h1>` typography (the headline-small style)

#### Scenario: Header height

- **WHEN** a signed-in fan opens the Timetable on a phone without a top safe area
- **THEN** the page header, with the notification bell in it, is 64 px tall

#### Scenario: Higher contrast

- **WHEN** the system asks for more contrast
- **THEN** the header's bottom border takes the higher-contrast `outline-variant` value
