## Why

A user of the fan app said that Discovery's bubbles and the Timetable are too colourful. Two causes were measured on 2026-12-27 on frontend v1.212.0. The artist colours ask for a chroma of 0.3 to 0.4, more than an sRGB screen can show on any hue, so every artist is drawn at the screen's limit. Discovery's bubbles joined those colours in v1.206.6 (2026-12-21); until then they had their own, less saturated ones.

The owner tuned the colours on a page that draws both screens from sliders, and chose the values in this change.

## What Changes

- **Artist colours.** The colours that fill a surface get calmer: none of the card fill, the lit card fill, the bubble and the accent has a chroma above 0.26. The card fill goes from `oklch(75% 0.3 h)` to `oklch(80% 0.26 h)`, and its other end from `oklch(75% 0.3 h+40)` to `oklch(74% 0.26 h+40)`. The hue of each artist stays.
- **Stage header.** HOME, NEAR and AWAY lose their solid orange, cyan and magenta fills. Each keeps its stage colour on its letters and on a line under it, over a dark tint of that colour.
- **Unchanged.** The light of a matched card (its border, glow and beam, and the laser beam) stays exactly as it is, and so does the lime date text, both by the owner's choice. So do the magenta-to-blue brand gradient, the Righteous headings, the virtual ticket's paper and inks, and the stage colour tokens.

The same set of colours draws the Tier view, the tier list image and the live lineup images, so they change with Discovery and the Timetable.

No analytics event is needed: no screen or fan action is added or changed.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `components/infrastructure/fan/web/global/design-tokens`: the card fill's values, how the bubble relates to it, and an upper limit on the chroma of the colours that fill a surface.
- `components/infrastructure/fan/web/global/timetable-grid`: the stage header's colours.

## Impact

- **frontend** only: the table of artist colours and its generated stylesheet, the stage header, their tests and stories, and the install screenshots, which show Discovery and the Timetable.
- No proto, backend, database or infrastructure change.
