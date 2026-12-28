## MODIFIED Requirements

### Requirement: Matched event card glow opacity
The timetable matched event card (`[data-matched]`) SHALL render a diffuse glow around its border, in the artist's color, at alpha 40% or lower so that the glow does not visually overwhelm surrounding content.

#### Scenario: Matched card glow is visually subdued
- **WHEN** a concert card has the `data-matched` attribute
- **THEN** the surrounding box-shadow glow SHALL use an alpha value of 40% or lower in every layer outside the card

### Requirement: Three-Lane Timetable Grid Layout
The system SHALL display live events in a three-column equal-width timeline layout organized by geographical proximity and date, with festival-style sticky STAGE headers using per-stage identity colors and a vibrant dark-themed aesthetic. The timetable SHALL handle data loading errors gracefully and distinguish between empty data and error states.

#### Scenario: Timetable shows loading skeletons and a retryable error
- **WHEN** the timetable loads event data
- **THEN** the pending state SHALL display loading skeletons matching the three-lane card layout, until the first load has settled
- **AND** a failed first load SHALL display an error message with a "Retry" button in place of the skeletons and the lanes

#### Scenario: Timetable displays empty state
- **WHEN** the timetable data loads successfully but no events are found
- **THEN** the system SHALL display an empty state message (distinct from the error state)
- **AND** the empty state SHALL NOT be confused with a loading failure

#### Scenario: Timetable silently displays cached data on refresh failure
- **WHEN** the timetable has previously loaded data successfully
- **AND** a subsequent data refresh fails
- **THEN** the system SHALL continue displaying the previously loaded data silently
- **AND** the system SHALL NOT display any warning banner or stale data indicator
- **AND** the error SHALL be logged for observability but not surfaced to the user

#### Scenario: Equal-width three-lane grid
- **WHEN** the timetable renders the event grid
- **THEN** the system SHALL use `grid-template-columns: 1fr 1fr 1fr` for equal lane widths
- **AND** each lane SHALL occupy exactly one-third of the viewport width

#### Scenario: Festival-style color-coded STAGE headers
- **WHEN** the timetable renders
- **THEN** the system SHALL display a sticky header row at the top of the timetable
- **AND** each stage header span SHALL show the hue of its stage identity color in its letters, its background and a 2px line along its bottom edge, not as a solid fill of that color:
  - `[data-stage="home"]`: `--color-stage-home` (orange)
  - `[data-stage="near"]`: `--color-stage-near` (cyan)
  - `[data-stage="away"]`: `--color-stage-away` (magenta)
- **AND** the background SHALL be that hue at 25% lightness and a chroma of 0.045
- **AND** the letters SHALL be that hue at 84% lightness and a chroma of 0.1, and measure at least 4.5:1 against the background
- **AND** the line SHALL be that hue at the stage identity color's own lightness and a chroma of 0.15
- **AND** the labels SHALL read `HOME`, `NEAR` and `AWAY` (the lane names of the Brand Expression Registry) in the `headline-small` type style, so they are in the brand typeface at weight 400, in uppercase text
- **AND** the header row SHALL stay at the top of the timetable while the lanes scroll beneath it, with an opaque background

#### Scenario: Lane 1 - HOME STAGE
- **WHEN** displaying the HOME STAGE lane
- **THEN** the system SHALL show events in the user's registered prefecture (proto field: `home`)
- **AND** cards SHALL feature the artist name as the dominant visual element
- **AND** each lane SHALL be an inline-size container, so its cards size their text from the lane's width

#### Scenario: Lane 2 - NEAR STAGE
- **WHEN** displaying the NEAR STAGE lane
- **THEN** the system SHALL show events in nearby prefectures (proto field: `nearby`)
- **AND** cards SHALL display artist name and location label

#### Scenario: Lane 3 - AWAY STAGE
- **WHEN** displaying the AWAY STAGE lane
- **THEN** the system SHALL show events in all other prefectures (proto field: `away`)
- **AND** cards SHALL display artist name and location label

#### Scenario: Dynamic artist name font sizing
- **WHEN** rendering an artist name within a lane card
- **THEN** the system SHALL use CSS container queries to dynamically size the font
- **AND** the font size SHALL use `clamp(12px, 5cqi, 24px)` or equivalent container-relative sizing
- **AND** the minimum font size SHALL be 12px to ensure readability
- **AND** long artist names SHALL wrap with `overflow-wrap: break-word`
- **AND** card height SHALL expand to accommodate line breaks (no fixed height, no text truncation)

#### Scenario: Stage-colored lane accents
- **WHEN** rendering the lane columns in the timetable
- **THEN** each lane SHALL have a subtle `border-block-start` accent using its stage color at 40% opacity
- **AND** lane separators SHALL use `border-inline-end` in `outline-variant`

#### Scenario: Date separator gradient treatment
- **WHEN** rendering a date separator between date groups
- **THEN** the separator background SHALL use a linear gradient from `--color-stage-home` through `--color-stage-near` to `--color-stage-away` at 10% opacity
- **AND** the date text SHALL use `--color-brand-accent` color
- **AND** the separator SHALL maintain `position: sticky` with `inset-block-start: 0` behavior and the app's one backdrop blur
