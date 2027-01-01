# Spec Delta

## MODIFIED Requirements

### Requirement: The prompt card's presentation

The card SHALL be an outlined card of the shared card style (UI Primitives, "One card style"), with a 2 px brand gradient line along its top edge in place of the top of its outline, and SHALL keep the page's horizontal margins. The action SHALL be the shared filled button at its standard size, beside the description and not on a row of its own; the close control SHALL stand beside the label and the title.

#### Scenario: Card stays compact
- **WHEN** the sign-up card is shown on a screen 412 px wide in Japanese
- **THEN** its title is on one line, the card is at most 128 px tall, and the Sign Up button stands beside the description

#### Scenario: Title on two lines
- **WHEN** the sign-up card is shown on a screen 360 px wide in Japanese
- **THEN** its title takes two lines, the card is at most 160 px tall, and the Sign Up button stands beside the description

### Requirement: The prompt card's text styles stay readable on the card

The prompt card's label SHALL use the label-small style in the brand primary colour (the `primary` role does not reach 4.5:1 on the card), its title the title-large style in the brand typeface and its description the body-medium style in the `on-surface-variant` role, each at 4.5:1 or more against the card.

#### Scenario: Card text contrast
- **WHEN** a prompt card is shown
- **THEN** its label, title and description each measure at least 4.5:1 against the card
