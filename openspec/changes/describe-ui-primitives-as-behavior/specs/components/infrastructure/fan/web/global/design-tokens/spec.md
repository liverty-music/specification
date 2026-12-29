## ADDED Requirements

### Requirement: Icons come in shared sizes and take the text colour

Every icon in the fan app SHALL come from one shared set and take the colour of the text around it. It SHALL be as large as that text unless a screen asks for a size: 16, 20, 24 or 40 px, or one its own style gives. An icon that stands on its own, as in a list row, the navigation bar or a floating button, SHALL be 24 px.

#### Scenario: An icon beside text

- **WHEN** an icon is shown and no size is asked for
- **THEN** it is as wide and as tall as the font size of the text around it

#### Scenario: The size steps

- **WHEN** a screen asks for the small, medium, large or extra-large icon
- **THEN** the icon is 16, 20, 24 or 40 px wide and tall

#### Scenario: An icon standing on its own

- **WHEN** an icon stands on its own, as in a list row, the navigation bar or a floating button
- **THEN** it is 24 px wide and tall

#### Scenario: A screen that sizes an icon itself

- **WHEN** a screen's own style gives an icon a size
- **THEN** the icon is drawn at that size

#### Scenario: An icon in coloured text

- **WHEN** an icon is shown inside text or a control of a given colour
- **THEN** its lines and fills are that colour
