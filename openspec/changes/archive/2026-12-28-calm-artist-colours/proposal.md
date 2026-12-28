## Why

A user of the fan app said that Discovery's bubbles and the Timetable are too colourful. Two causes were measured on 2026-12-27 on frontend v1.212.0. The artist colours ask for a chroma of 0.3 to 0.4, more than an sRGB screen can show on any hue, so every artist is drawn at the screen's limit. Discovery's bubbles joined those colours in v1.206.6 (2026-12-21); until then they had their own, less saturated ones.

The bubbles have also stood still since v1.146.0 (2026-11-08), when a performance change let the physics engine put them to sleep. Before it, a settled field kept shifting by a few pixels; the owner missed that motion.

The owner tuned the colours, the look of the bubbles, their motion and the background on pages that draw the screens from sliders, and chose the values in this change.

## What Changes

- **Artist colours.** The colours that fill a surface get calmer: none of the card fill, the lit card fill, the bubble and the accent has a chroma above 0.26. The card fill goes from `oklch(75% 0.3 h)` to `oklch(80% 0.26 h)`, and its other end from `oklch(75% 0.3 h+40)` to `oklch(74% 0.26 h+40)`. The hue of each artist stays.
- **Bubbles.** The body becomes a pale, soft film: see-through at its centre, coloured towards its edge, with no highlight and no outline.
- **Bubble motion.** Bubbles at rest drift within 6 px of their place without end.
- **Discovery's background.** The Artists view looks like it is under water: light shafts, the rippling light of the surface and tiny rising air bubbles replace the twinkling stars. Search results and the Concerts view keep a plain background.
- **Animation setting.** The switch in Settings also stops the drift and the water, and its description names Discovery.
- **A matched card's light.** The glow around a matched card is softer, at 50% alpha or lower, and the laser beam down to it takes the card's own colours. The owner asked for both after looking at the first preview.
- **Unchanged.** A matched card's border, the beam inside it and its glowing name stay exactly as they are, and so do the stage header's solid colours and the lime date text, all by the owner's choice. So do the magenta-to-blue brand gradient, the Righteous headings, the virtual ticket's paper and inks, and the stage colour tokens.

The same set of colours draws the Tier view, the tier list image and the live lineup images, so they change with Discovery and the Timetable.

No analytics event is needed: no screen or fan action is added or changed. The existing frame-timing event of Discovery shows what the motion costs on fans' devices.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `components/infrastructure/fan/web/global/design-tokens`: the card fill's values, how the bubble relates to it, an upper limit on the chroma of the colours that fill a surface, and which motion follows the Animation setting under reduced motion.
- `components/infrastructure/fan/web/route/discovery`: the look of a bubble, its drift at rest, the underwater background, and the setup its frame bounds are measured on (desktop Chrome with 4x CPU throttling again, instead of the owner's phone).
- `components/infrastructure/fan/web/route/settings`: the Animation switch also covers Discovery.

## Impact

- **frontend** only: the table of artist colours and its generated stylesheet, the painting and hit testing of the bubbles, Discovery's background component, the description of the Animation switch, their tests and stories, and the install screenshots, which show Discovery and the Timetable.
- No proto, backend, database or infrastructure change.
