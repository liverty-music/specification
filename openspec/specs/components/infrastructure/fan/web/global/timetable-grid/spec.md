# Timetable Grid

## Purpose

Renders the shared three-lane concert card grid showing each artist's followed events with the artist name, hype-driven visual prominence, and a subtle glow effect on matched cards.

## Requirements

### Requirement: Fanart Data Propagation
The frontend service layer SHALL extract fanart image URLs from the `Artist.fanart` proto field in `FollowService.List` responses and propagate them to the `LiveEvent` and `FollowedArtist` view models for consumption by UI components.

#### Scenario: ListFollowed returns artist with fanart
- **WHEN** the `FollowService.List` RPC returns an artist with populated fanart data
- **THEN** the service layer SHALL map the `artist_background` and `artist_thumb` URLs to the corresponding view model fields

#### Scenario: ListFollowed returns artist without fanart
- **WHEN** the `FollowService.List` RPC returns an artist without fanart data
- **THEN** the view model image URL fields SHALL be undefined or empty, triggering fallback display in UI components

#### Scenario: Timetable events enriched with fanart
- **WHEN** the timetable constructs `LiveEvent` objects from concert data
- **THEN** the system SHALL look up fanart URLs by artist ID from the `FollowService.List` response and attach them to the `LiveEvent`

### Requirement: Artist name larger than the location label
The artist name on an event card SHALL be visually prominent and clearly distinguishable from the location label below it: its font size SHALL be larger than the location label's.

#### Scenario: Text fallback versus location label
- **WHEN** an event card displays an artist name with a location label below
- **THEN** the artist name font size SHALL be noticeably larger than the location label font size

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

### Requirement: Event card computes display properties
The `ConcertCard` component SHALL compute background color from artist name and format dates in Japanese locale.

#### Scenario: Background color from artist name
- **WHEN** an `ConcertCard` is rendered with an event
- **THEN** `backgroundColor` SHALL return the HSL color from `artistColor(event.artistName)`

#### Scenario: Click dispatches event-selected
- **WHEN** the user clicks the event card
- **THEN** a bubbling `CustomEvent` named `event-selected` SHALL be dispatched with `{ event }` in `detail`

### Requirement: Live highway displays grouped events
The `LiveHighway` component SHALL render date groups and delegate event selection.

#### Scenario: Empty state
- **WHEN** `dateGroups` is an empty array
- **THEN** `isEmpty` SHALL return `true`

#### Scenario: Event selection delegation
- **WHEN** `onEventSelected` is called with a custom event containing a `LiveEvent`
- **THEN** it SHALL open the concert sheet with that event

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

### Requirement: The beam effect is presentational and costs nothing to render

The laser beam spotlight SHALL be driven by the scroll position of the concert it
is anchored to, without per-frame scripting and without reading the geometry of
any concert card. Reading card geometry to position the beams forces layout, so
it costs main-thread time proportional to the number of concerts.

The effect is off unless the fan turns it on. While it is off it SHALL add no
work to building or rendering the timetable: no concert card SHALL declare a
beam timeline or carry a beam binding that is observed for changes, and no beam
set SHALL be computed. A card MAY carry a fixed name derived from its concert's
identity, set once when the card is built, so that turning the effect on needs
nothing from the cards. Turning the effect on or off SHALL NOT rebuild the
timetable, and while it is on its cost SHALL be proportional to the number of
beams drawn, not to the number of cards.

The effect SHALL degrade to no beams where the platform cannot drive it, and its
absence SHALL change nothing else: the timetable, the toggle and the persisted
preference SHALL behave identically.

#### Scenario: Beams track scroll position without scripting

- **WHEN** the fan scrolls the timetable with the beam effect enabled
- **THEN** each beam SHALL follow its anchor concert's position
- **AND** no per-frame script SHALL read the position or size of any concert card

#### Scenario: Beams do not defeat viewport-scoped rendering

- **WHEN** the beam effect is enabled on a timetable whose later dates are not
  yet built
- **THEN** the beams SHALL NOT cause any of those dates to be built
- **AND** a matched concert whose date is not built SHALL have no beam

#### Scenario: Only concerts on screen are lit

- **WHEN** the beam effect is enabled on a timetable longer than the viewport
- **THEN** only the concerts currently on screen SHALL have a beam drawn
- **AND** a concert the fan has not scrolled to SHALL NOT be lit, whether its
  date is merely below the fold or not built at all

#### Scenario: Beams are absent where unsupported, with nothing else affected

- **WHEN** the fan's browser cannot drive the effect
- **THEN** no beams SHALL be shown
- **AND** the toggle SHALL still be offered, still persist the preference, and the
  timetable SHALL render and behave exactly as it does with the effect disabled

#### Scenario: Disabled beams cost nothing

- **WHEN** the beam effect is off and the timetable is built
- **THEN** no concert card SHALL declare a beam timeline
- **AND** no card SHALL carry a beam binding that is observed for changes
- **AND** no beam set SHALL be computed

#### Scenario: Turning beams on reaches the concerts already on screen

- **WHEN** the fan turns the beam effect on while the timetable is displayed
- **THEN** the matched concerts already on screen SHALL be lit without leaving
  the page
- **AND** no date group or concert card SHALL be rebuilt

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
- **THEN** the artist name SHALL be white with the halo of design-tokens "Artist colours", and SHALL glow in the artist's color outside the halo

#### Scenario: Unmatched card shows the artist's color without light

- **WHEN** an unmatched event card is rendered
- **THEN** the card SHALL fill with the same diagonal gradient of the artist's color as a matched card, at a lighter shade
- **AND** the card SHALL have a 1px border in `outline-variant`
- **AND** the card SHALL show a fine grain texture at 8% opacity over its background
- **AND** the artist name SHALL be white with the halo of design-tokens "Artist colours"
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
- **THEN** the card's colours SHALL be the artist's colours of design-tokens "Artist colours": the unmatched fill, the matched fill and the matched card's border, glow and beam

#### Scenario: Artist name is readable on every hue

- **WHEN** a matched or an unmatched card is rendered for an artist of any hue from 0 to 359 degrees
- **THEN** the artist name and the location label measure at least 4.5:1 against the card in the automated contrast check

#### Scenario: Card treatments hold still

- **WHEN** a matched or unmatched event card is on screen, whether or not the fan prefers reduced motion
- **THEN** no part of the card's matched or unmatched treatment SHALL animate
- **AND** the treatment SHALL look the same with reduced motion as without it

### Requirement: Artist name shown on every card

Every timetable event card SHALL show the artist's name as text, horizontally centered on the card, in white at full opacity on matched and unmatched cards alike. A card SHALL NOT show the artist's logo image.

#### Scenario: Artist name centered on the card

- **WHEN** an event card is rendered
- **THEN** the artist's name SHALL be shown as text, horizontally centered on the card

#### Scenario: Unmatched card name at full visibility

- **WHEN** an unmatched event card is rendered
- **THEN** the artist's name SHALL render in white with no opacity reduction or dimming filter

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
