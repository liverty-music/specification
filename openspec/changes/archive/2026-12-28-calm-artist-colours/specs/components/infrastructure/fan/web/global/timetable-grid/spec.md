## MODIFIED Requirements

### Requirement: Timetable Grid Custom Element

The system SHALL provide a reusable `<timetable-grid>` custom element that renders a 3-column concert lane grid (home/nearby/away) with stage headers, date separators, event cards, and laser beam effects.

#### Scenario: Render date groups with 3-column layout

- **WHEN** `<timetable-grid>` receives a `dateGroups` binding containing `DateGroup[]`
- **THEN** the element SHALL render a 3-column grid with stage headers labeled HOME, NEAR, and AWAY
- **AND** each date group SHALL display a sticky date separator followed by three lane columns containing `<concert-card>` components

#### Scenario: Laser beam effects for matched events

- **WHEN** `showBeams` is true (default) and the date groups contain matched events
- **THEN** the element SHALL render laser beam overlays spanning from the top of the lanes to each matched event card
- **AND** the beams SHALL follow the scroll as "The beam effect is presentational and costs nothing to render" states, with no script running as the fan scrolls
- **AND** the element's own CSS SHALL NOT establish a CSS containing block that would clip `position: fixed` children

#### Scenario: A laser beam has its card's colours

- **WHEN** a beam reaches down to a matched card, for an artist of any hue from 0 to 359 degrees
- **THEN** the body of the beam SHALL have the two colours of the card's fill, each on the side of the card where the fill has it
- **AND** the two edges of the beam SHALL have the colour of the card's border

#### Scenario: Readonly mode suppresses card interaction

- **WHEN** `isReadonly` is set to true
- **THEN** all `<concert-card>` components SHALL be rendered with `readonly="true"`
- **AND** tapping a card SHALL NOT dispatch the `event-selected` event

#### Scenario: Interactive mode dispatches event selection

- **WHEN** `isReadonly` is false and the user taps an event card
- **THEN** the `event-selected` custom event SHALL bubble up from the element
- **AND** the event detail payload SHALL contain the selected `Concert` object

#### Scenario: Empty lane display

- **WHEN** a lane (home, nearby, or away) has no concerts for a given date
- **THEN** the lane SHALL display a placeholder dash ("—")

### Requirement: Matched event card glow opacity

The glow around a matched event card (`[data-matched]`) SHALL be in the artist's colours at 50% alpha or lower in every layer, so that it does not overwhelm the content around it.

#### Scenario: Matched card glow is visually subdued

- **WHEN** a concert card has the `data-matched` attribute
- **THEN** every layer of the glow around the card SHALL have an alpha of 50% or lower
