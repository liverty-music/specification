## Why

A user of the fan app said that Discovery's bubbles and the Timetable are too colourful. Two causes were measured on 2026-12-27 on frontend v1.212.0. The artist colours ask for a chroma of 0.3 to 0.4, more than an sRGB screen can show on any hue, so every artist is drawn at the screen's limit. Discovery's bubbles joined those colours in v1.206.6 (2026-12-21); until then they had their own, less saturated ones.

The owner tuned the colours on a page that draws both screens from sliders, and chose the values in this change.

## What Changes

- **Artist colours.** No artist colour has a chroma above 0.26. The card fill goes from `oklch(75% 0.3 h)` to `oklch(80% 0.26 h)`, and its other end from `oklch(75% 0.3 h+40)` to `oklch(74% 0.26 h+40)`. The lit card fill, the bubble, the accent and the live lineup poster's glow follow. The hue of each artist stays.
- **Matched card.** Its light is reduced to about half: two outer glow layers instead of five, and a weaker beam.
- **Stage header.** HOME, NEAR and AWAY lose their solid orange, cyan and magenta fills. Each keeps its stage colour on its letters and on a line under it, over a dark tint of that colour.
- **Laser beam.** Its colours, written in its own stylesheet until now, move into the one set of artist colours.
- **Unchanged.** The date text stays lime (the owner's choice), and so do the magenta-to-blue brand gradient, the Righteous headings, the virtual ticket's paper and inks, and the stage colour tokens.

The same set of colours draws the Tier view, the tier list image and the live lineup images, so they change with Discovery and the Timetable.

No analytics event is needed: no screen or fan action is added or changed.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `components/infrastructure/fan/web/global/design-tokens`: the card fill's values, how the bubble relates to it, and an upper limit on the chroma of the artist colours.
- `components/infrastructure/fan/web/global/timetable-grid`: the stage header's colours, and the matched card's glow.

## Impact

- **frontend** only: the table of artist colours and its generated stylesheet, the concert card, the stage header, the laser beam, their tests and stories, and the install screenshots, which show Discovery and the Timetable.
- No proto, backend, database or infrastructure change.
