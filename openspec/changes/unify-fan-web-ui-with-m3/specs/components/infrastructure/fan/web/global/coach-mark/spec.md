## MODIFIED Requirements

### Requirement: Spotlight Visual Layer via Box-Shadow

The coach mark SHALL dim the whole viewport with the shared scrim (32% black, the one scrim of modal surfaces) except for a cutout over its target, and SHALL outline the cutout with the brand accent border. The cutout SHALL extend 8px beyond the target on every side and SHALL use the corner radius the screen gives for its target (12px when none is given). The target in the cutout SHALL glow as a guide moment's target does, steady under reduced motion. The dim layer SHALL never take taps: a tap on the dimmed area reaches the page beneath it.

#### Scenario: Spotlight renders with rounded cutout over target

- **WHEN** a coach mark is shown for a target
- **THEN** the viewport outside the cutout is dimmed with the shared scrim
- **AND** the cutout shows the target undimmed with rounded corners
- **AND** the target glows with the guide-moment glow
- **AND** a tap on the dimmed area reaches the page element beneath it

#### Scenario: Spotlight shape adapts per step

- **WHEN** the screen gives a corner radius of 50% for a circular target
- **THEN** the cutout is a circle
- **WHEN** the screen gives no corner radius
- **THEN** the cutout corners are 12px

#### Scenario: Spotlight cutout has padding around target

- **WHEN** the spotlight is positioned over a target element
- **THEN** the cutout extends 8px beyond the target's bounds on all sides

## ADDED Requirements

### Requirement: The tip is drawn as the guide line is

The coach mark message SHALL be drawn as the guide line is (guide-moment): on the `surface-container-high` fill with a 1px `tertiary` border and the large corner shape, in the app's base UI font, at most 320px wide, and SHALL break Japanese text at phrase boundaries with balanced line lengths.

#### Scenario: The tip is drawn as the guide line is

- **WHEN** the coach mark message is displayed
- **THEN** it sits on the same surface, border and corner shape as the guide line
- **AND** the text uses the app's base UI font

#### Scenario: Japanese message breaks at phrase boundaries

- **WHEN** the message 「カードをタップして、チケットや会場をチェック」 wraps onto two lines
- **THEN** no word such as 「チケット」 is split across the lines

## REMOVED Requirements

### Requirement: Tooltip Visual Treatment

**Reason**: The tip was white text directly on a 70% black dimmed layer. The dimmed layer is now the shared scrim (32%), on which bare text is not reliably readable, and the change keeps one drawing for onboarding pointers.

**Migration**: "The tip is drawn as the guide line is", which keeps the font, width and Japanese line breaking.
