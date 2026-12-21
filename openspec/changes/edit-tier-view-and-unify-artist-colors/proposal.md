## Why

The Tier view of My Artists is hard to use once a fan follows many artists, and artists look different on each screen.

- **Browsing and moving are one state.** A swipe that starts on a card moves the card instead of scrolling ("Moving an artist in the Tier view"), and cards cover most of the view, so a fan who only wants to look keeps picking cards up.
- **The target row is often off screen.** With 30 to 100 follows (the LIVE HOUSE, HALL and ARENA limits) the four rows are taller than the screen. AWAY is at the top, 「画像に載せない」 at the bottom, and a drag does not scroll the page, so a card cannot reach a row that is out of view.
- **The level column takes width.** The column on the left of each row and the equal two-column cards make a NEARBY row of 30 artists about 890 px tall on a 360 px wide screen.
- **An artist has three colours.** "Each artist has a stable color" fixes only the hue. Lightness and chroma come from separate formulas in the timetable (`oklch(75% 0.3 h)`), the Tier view and tier list image (`hsl(h 78% 42%)` to `hsl(h+45 78% 28%)`), the list view's 🔥 dots, Discovery's bubbles and the live lineup images, so the Tier view looks dark next to the timetable. Nobody chose this; it followed from making the Tier view look like the image (archived change `share-tier-list-and-live-lineup`, decisions 8 and 21).
- **White names on the timetable fail contrast.** White text on the timetable's card fill measures 1.65:1 to 3.85:1 depending on the hue, below WCAG AA's 4.5:1, although design-tokens requires legibility across the full hue range.

## What Changes

- **Edit mode in the Tier view.** Choosing Edit in the action menu on the Tier view enters edit mode there; it no longer switches to the list view. Outside edit mode a card is not moved by a swipe or a tap, and the page scrolls. In edit mode a card is moved at once by dragging (no long press) or by tapping it and then a target, as today; the Share button and the swap tile are hidden, and Done leaves edit mode. Unfollowing stays in the list view's edit mode.
- **The rows become drop targets while an artist is moved.** When a card is lifted or tapped in edit mode, the other cards are hidden and the four rows shrink to drop targets that fit on one screen, so any card reaches any row from any scroll position, by drag or by tap, with the least movement to the next row.
- **Rows with a band header and cards sized to their names.** Each row is headed by a band with the row's name and its push caption, in place of the left column, and the cards are as wide as their names and wrap onto the next line in display order. **BREAKING** for the look the owner approved: the Tier view and the tier list image no longer have equal cards in two columns. The tier list image follows the Tier view, so it changes the same way.
- **One definition of an artist's colours.** Every screen and image that draws an artist in its colour (timetable cards, the Tier view, the tier list image, the list view's 🔥 dots, the live lineup images, Discovery's bubbles and the virtual ticket) takes its colours from one definition, at the timetable's lightness and chroma. The Tier view, the tier list image, the 🔥 dots, the lineup images and the bubbles change colour; the timetable and the virtual ticket keep theirs.
- **A dark halo behind white artist names.** White names on an artist's colour get a dark halo in the artist's own hue, so they meet 4.5:1 on every hue. This adds the halo to the timetable's cards.
- **One source for the stage colours and the share images' palette.** The share image painters stop repeating the stage colours and their own palette as separate literals.
- **Help.** The My Artists help says that moves in the Tier view start from Edit, and that unfollowing is done from Edit on the list view.

No analytics event is added. Moves are already measured by `follow.hype_changed` (`set_by: fan`) and shares by `tier.shared`; edit mode only changes how a move starts.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `components/infrastructure/fan/web/route/my-artists`: the Tier view gets edit mode, and its rows become drop targets while an artist is moved; moves need edit mode; Edit on the Tier view stays on the Tier view; the rows get a band header and cards sized to their names; the tier list image follows the new layout; the Tier view's guide moment works with edit mode; an artist's colour comes from the one definition.
- `components/infrastructure/fan/web/global/design-tokens`: artist colours have one definition, at the timetable's lightness and chroma, used by every screen and image, and white text on an artist's colour has a dark halo that meets 4.5:1 on every hue.
- `components/infrastructure/fan/web/global/timetable-grid`: the artist name on a card carries the halo.
- `components/infrastructure/fan/web/route/discovery`: a bubble's colours come from the artist colours instead of an HSL formula.
- `components/infrastructure/fan/web/global/page-help`: the My Artists help content describes moving in edit mode and unfollowing from the list view.

## Impact

- **frontend only.** No proto, backend or infrastructure change.
- `src/routes/my-artists/` (route, `tier-view/`, `share/` and the tier list image painter), `src/adapter/view/artist-color.ts`, `src/components/timetable-grid/`, `src/components/artist-bubbles/` (sprites painted in a Worker), the virtual ticket and tear tickets, the live lineup painter in `src/routes/timetable/share/`, `src/lib/share/`, the help sheet and the locales.
- Storybook baselines change for every surface whose colours or layout change.
- The in-flight change `prepare-fan-web-for-public-launch` rewrites the three help sheets (its task 4.8); whichever lands second keeps the other's My Artists help text.
