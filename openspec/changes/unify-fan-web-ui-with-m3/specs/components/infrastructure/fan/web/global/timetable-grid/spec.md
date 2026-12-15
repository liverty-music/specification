## MODIFIED Requirements

### Requirement: Timetable cards show whether the hype level matches the concert

The system SHALL visually distinguish timetable event cards based on whether the artist's hype level matches the concert by its lane, rather than on hype level alone. A card is "matched" when the artist's hype level matches the concert's lane, and "unmatched" otherwise. A matched card SHALL look lit like a festival stage; an unmatched card SHALL show the artist's color without light effects.

The match truth table:
- **watch**: never matched (any lane)
- **home**: matched on HOME STAGE only
- **nearby**: matched on HOME STAGE and NEAR STAGE
- **away**: matched on HOME STAGE, NEAR STAGE, and AWAY STAGE

#### Scenario: Match computation is application-code responsibility

- **WHEN** the system builds the data used to render a timetable event card
- **THEN** the match result SHALL be computed as a pure function comparing hype level and lane
- **AND** the result SHALL be exposed as a matched/unmatched state on the card's data
- **AND** the card's template SHALL bind a `data-matched` attribute from this state
- **AND** CSS SHALL NOT contain hype-lane comparison logic

#### Scenario: Matched card is lit like a stage

- **WHEN** a matched event card is rendered
- **THEN** the card SHALL fill with a diagonal gradient of the artist's color, from the artist's hue to that hue turned by 40 degrees
- **AND** the card SHALL have a 2px border in a bright tint of the artist's color
- **AND** the card SHALL glow in the artist's color around its edges and inward from its top edge

#### Scenario: Matched card has a light beam from above

- **WHEN** a matched event card is rendered
- **THEN** a narrow beam of light in the artist's color SHALL fall from the center of the card's top edge, brightest at the top and faded out before 70% of the card's height
- **AND** the beam SHALL stay inside the card

#### Scenario: Matched card artist name glows

- **WHEN** a matched event card is rendered
- **THEN** the artist name SHALL glow in the artist's color

#### Scenario: Unmatched card shows the artist's color without light

- **WHEN** an unmatched event card is rendered
- **THEN** the card SHALL fill with the same diagonal gradient of the artist's color as a matched card, at a lighter shade
- **AND** the card SHALL have a 1px border in `outline-variant`
- **AND** the card SHALL show a fine grain texture at 8% opacity over its background
- **AND** the card SHALL have no glow, no light beam, and no glow on the artist name

#### Scenario: Away artist matched on all stages

- **GIVEN** a user has set an artist's hype to Away (どこでも！)
- **WHEN** that artist's concerts appear on HOME STAGE, NEAR STAGE, and AWAY STAGE
- **THEN** all three cards SHALL render as matched (lit like a stage, with a light beam and a glowing artist name)

#### Scenario: Home artist matched only on home stage

- **GIVEN** a user has set an artist's hype to Home (地元)
- **WHEN** that artist's concerts appear on HOME STAGE and AWAY STAGE
- **THEN** the HOME STAGE card SHALL render as matched
- **AND** the AWAY STAGE card SHALL render as unmatched (no glow, no light beam, grain texture)

#### Scenario: Watch artist always unmatched

- **GIVEN** a user has set an artist's hype to Watch (チェック)
- **WHEN** that artist's concerts appear on any stage
- **THEN** all cards SHALL render as unmatched

#### Scenario: Artist color source

- **WHEN** computing visual effects for a matched or unmatched event card
- **THEN** the artist color SHALL be derived from the existing deterministic color generation logic

#### Scenario: Card treatments hold still

- **WHEN** a matched or unmatched event card is on screen, whether or not the fan prefers reduced motion
- **THEN** no part of the card's matched or unmatched treatment SHALL animate
- **AND** the treatment SHALL look the same with reduced motion as without it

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
- **AND** each stage header span SHALL use its stage identity color as background via `data-stage` attribute selectors (CUBE CSS exception pattern) within the timetable block's `@scope`:
  - `[data-stage="home"]`: `--color-stage-home` (orange)
  - `[data-stage="near"]`: `--color-stage-near` (cyan)
  - `[data-stage="away"]`: `--color-stage-away` (magenta)
- **AND** text color SHALL be the `surface` color role (dark) for contrast against the vibrant backgrounds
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

### Requirement: Date rows deal their concerts in as they come into view

When a date row comes into view from either the bottom or the top edge of the timetable, its concert cards SHALL be dealt in: each card flies in from the right and from behind, turning towards the fan in depth, and settles with a slight overshoot. Only the cards SHALL move; the lanes' frames and the mark of an empty lane SHALL stay in place. In a browser that can start an animation when an element comes into view, the cards SHALL be dealt in lane by lane in the order HOME, NEAR, AWAY, and within a lane from the top card down, whichever edge the row comes in from; the animation SHALL start once 40% of the row is in view, SHALL run for 800 ms on each card whatever the scroll speed, and each card SHALL start 100 ms after the card above it in its lane, with each lane starting 100 ms after the lane before it. In a browser that cannot, the same motion SHALL follow the scroll position while the row enters, so its pace follows the scroll; in such a browser each card SHALL follow its own scroll position, so each card moves as it crosses the edge: in a row entering from the bottom, lane by lane in the order HOME, NEAR, AWAY and within a lane from the top down; in a row coming back from the top, each card as it reappears. In such a browser each card SHALL also deal out as it leaves through the top edge, once 40% of the card has left, so that scrolling back up deals it in again at the top edge. A row that has fully left the view SHALL be dealt in again the next time it comes into view. Under reduced motion the rows SHALL appear in place with no movement.

#### Scenario: Scrolling down

- **WHEN** the fan scrolls down and a row comes in at the bottom edge
- **THEN** its concert cards are dealt in, HOME first, then NEAR, then AWAY
- **AND** in a browser that can start an animation when an element comes into view, the first NEAR card starts 100 ms and the first AWAY card 200 ms after the first HOME card
- **AND** the lanes' frames and an empty lane's mark do not move

#### Scenario: Cards in one lane

- **WHEN** a row comes into view with two concerts in its HOME lane, in a browser that can start an animation when an element comes into view
- **THEN** the lower card starts 100 ms after the upper one

#### Scenario: Scrolling up after a month jump

- **WHEN** the fan has jumped to a month and scrolls up, and a row comes in at the top edge
- **THEN** its cards are dealt in
- **AND** in a browser that can start an animation when an element comes into view, HOME first, then NEAR, then AWAY, and each lane from the top card down

#### Scenario: Fast scroll

- **WHEN** the fan flings the timetable so that a row crosses into view within 100 ms, in a browser that can start an animation when an element comes into view
- **THEN** the row's deal-in still runs for 800 ms after it starts

#### Scenario: A row comes back

- **WHEN** a row has been dealt in, the fan scrolls it fully out of view, then back
- **THEN** it is dealt in again

#### Scenario: Leaving through the top without entry-triggered animations

- **WHEN** in a browser that cannot start an animation when an element comes into view, the fan scrolls down until 40% of a row's first card has left through the top edge, then scrolls back up
- **THEN** that card deals out while it continues to leave, and deals in again as it comes back from the top

#### Scenario: Reduced motion

- **WHEN** the fan has asked the system for reduced motion
- **THEN** rows appear in place with no movement or delay

#### Scenario: The deal-in starts at 40% of the row

- **WHEN** the fan scrolls down slowly, in a browser that can start an animation when an element comes into view, and a row 200 px tall has 80 px in view
- **THEN** its first HOME card has started to be dealt in
