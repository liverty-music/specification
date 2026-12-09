## ADDED Requirements

### Requirement: Long text is set to be read

Text of three lines or more in the fan app SHALL use the full width its card or sheet offers, SHALL hold one topic to a paragraph, SHALL set parallel conditions as a list with one condition to an item, and SHALL NOT be faded with opacity.

#### Scenario: Resale terms before listing
- **WHEN** a fan opens the confirmation to list a ticket for official resale
- **THEN** its conditions are shown as a list, one condition to an item, across the sheet's width

#### Scenario: A consent description
- **WHEN** a fan opens a description under サービス改善の協力
- **THEN** it spans the card's width and each of its topics is its own paragraph

## MODIFIED Requirements

### Requirement: Reduced motion keeps a short fade

Under `prefers-reduced-motion: reduce` the app SHALL replace every movement (a slide, a growth, a turn, a scale) with a fade of at most 100 ms (`md.sys.motion.duration.short2`) and no movement, and SHALL stop decorative loops and effects (a shimmer, a pulse, a parallax, a flare, an ambient background). A section the fan opens to read more (a disclosure), an in-place edit of a list, a long scroll the app makes for the fan (the month jump), a bottom sheet's close and the welcome demonstration SHALL still change at once. A progress indicator keeps moving, since a still one reads as a frozen app, and the drawing of the artist bubble field is outside this requirement. The action menu's equalizer and the Tickets screen's stage follow the Animation setting instead (route/settings "The fan can stop the decorative motion"), which follows the device setting until the fan chooses. The duration tokens that drive movement SHALL be 0 ms under reduced motion; the effects spring's duration, which drives opacity only, SHALL be 100 ms.

#### Scenario: A surface appears under reduced motion

- **WHEN** a surface that normally slides, grows or turns in appears while `prefers-reduced-motion: reduce` is active
- **THEN** it fades in over at most 100 ms and does not move

#### Scenario: A decorative loop under reduced motion

- **WHEN** `prefers-reduced-motion: reduce` is active and the fan has not turned Animation on
- **THEN** no shimmer, pulse, parallax, flare or ambient background animation plays
