## Context

See proposal.md "Why" for the motivation. The current implementation, read on frontend `main` at `59c7c2ce` (2026-12-27):

- **One table.** `src/adapter/view/artist-colors.ts` holds every artist colour as lightness, chroma, hue offset and alpha. `scripts/generate-artist-palette.ts` writes `src/styles/artist-palette.css` from it. CSS, the main-thread canvas and the bubbles' Worker all read this table, so changing the table changes every screen and image.
- **One exception.** `src/components/timetable-grid/laser-beams.css` computes its colours from `--beam-hue` with formulas of its own, one of them at chroma 0.3. The beam effect is off unless the fan turns it on.
- **Stage header.** `src/components/timetable-grid/stage-header.css` fills each head with its `--color-stage-*` token and writes on it in the `surface` role.
- **Tests that pin today's values.** `artist-colors.spec.ts` ("returns the values the old formulas gave…"), the stage header block of `timetable-grid.stories.ts`, and `month-jump.stories.ts`, which repeats `oklch(62% 0.3 h)` and the beam's colour as literals.

### Measured effect of the chosen values

The mean over the 39 artists that Discovery showed on 2026-12-27, after clipping to the screen's gamut the way Chrome does:

| | Now | This change |
|---|---|---|
| Card fill, chroma on an sRGB screen | 0.207 | 0.183 (−12%) |
| Card fill, chroma on a Display P3 screen | 0.230 | 0.207 (−10%) |
| Card fill, lightness on an sRGB screen | 0.72 | 0.77 |
| Lit card fill, chroma on an sRGB screen | 0.219 | 0.193 (−12%) |
| Colour difference between card fill and lit card fill (OKLab distance, sRGB) | 0.104 | 0.051 |
| Hues that an sRGB screen cannot show in full (card fill) | 360 of 360 | 356 of 360 |

The change in the artist colours is therefore small. Most of what a fan will notice is the weaker light on matched cards and the darker stage header.

## Goals / Non-Goals

**Goals:**
- The app draws the colours the owner chose on the tuning page.
- The table stays the only place that defines an artist colour, and a test keeps its chroma at 0.26 or below.

**Non-Goals:**
- Changing how a hue is derived from an artist's name.
- Changing the stage colour tokens. The Tier view's rows, the share images, the plan list and the lane legend also read them.
- Changing the orb's own base palette, the virtual ticket or a light theme.

## Decisions

### 1. The table's new values

| Use | Now | New |
|---|---|---|
| `card-fill-from`, `card-fill-to` | `75% 0.3 h`, `75% 0.3 h+40` | `80% 0.26 h`, `74% 0.26 h+40` |
| `lit-fill-from`, `lit-fill-to` | `62% 0.3 h`, `62% 0.3 h+40` | `74% 0.26 h`, `63% 0.247 h+40` |
| `lit-bright` | `80% 0.4 h` | `94% 0.234 h` |
| `lit-mid` (the inner glow) | `65% 0.3 h` | `80% 0.234 h / 65%` |
| `lit-glow` | `75% 0.4 h / 50%` | `82% 0.26 h / 40%` |
| `lit-spill` | `60% 0.3 h / 25%` | `72% 0.234 h / 18%` |
| `beam-top`, `beam-mid` | alpha 80%, 40% | alpha 60%, 30% |
| `bubble-core` | `88% 0.18 h / 90%` | `94% 0.156 h / 92%` |
| `bubble-mid` | `75% 0.3 h / 80%` | `78% 0.26 h / 85%` |
| `bubble-edge` | `58% 0.26 h+20 / 60%` | `58% 0.229 h+30 / 70%` |
| `bubble-glow` | `80% 0.3 h / 60%` | `80% 0.26 h / 60%` |
| `accent` | `75% 0.3 h` | `75% 0.26 h` |
| `poster-glow` | `65% 0.28 h` | `65% 0.26 h` |

The first ten rows down to `bubble-edge` are what the tuning page drew for the owner's settings: chroma 0.260 for the bubble, the unmatched card and the matched card; lightness 80%; a gradient hue difference of 40 degrees; matched light 50%. The page did not draw the last three, so they only take the 0.26 limit. Every other use keeps its value.

Rejected: the pattern the owner first picked from five (card fill at chroma 0.125). It cut the measured chroma by 40%, but on the tuning page the owner preferred brighter colours.

### 2. A limit on chroma, checked by a test

The design-tokens spec states that no artist colour has a chroma above 0.26. A unit test reads the whole table, so a use added later cannot bring a stronger colour back unnoticed, as v1.206.6 did for the bubbles.

### 3. The matched card's light

`concert-card-spotlight.css` goes from five outer shadows and one inner shadow to:

```css
box-shadow:
	0 0 14px var(--artist-lit-glow),
	0 0 36px var(--artist-lit-spill),
	inset 0 4px 24px var(--artist-lit-mid);
```

The 2 px border, the beam and the glow on the name stay. They matter more than before, because the fills of a matched and an unmatched card are now closer to each other (see the measurements above).

### 4. The stage header derives its colours from the stage tokens

For each head, with `s` its `--color-stage-*` token: the background is `oklch(from s 25% 0.045 h)`, the letters are `oklch(from s 84% 0.1 h)`, and a 2 px line inside the bottom edge is `oklch(from s l 0.15 h)`. The letters measure at least 9.6:1 on the background in all three. The background is opaque, because the header stands over the scrolling list.

Rejected: changing the tokens themselves, because other surfaces read them (Non-Goals).

### 5. The laser beam reads the table

The beam's fill, edge and glow become uses in the table (`laser-*`). `beam-vars` sets `--artist-hue` instead of `--beam-hue`, so the generated stylesheet applies to the beam as it does to a card. Values stay, except the one at chroma 0.3, which becomes 0.26.

### 6. Shipping: preview first, approval on the preview

- **Preview: yes.** Whether a colour is calm enough is a judgment by eye on a real phone, which CI cannot make, and a phone's Display P3 screen draws these colours stronger than an sRGB monitor.
- **Approval before archive: no.** The owner approves on the preview, before the promotion.

### 7. Analytics

No event. The change adds no screen and no fan action.

## Risks / Trade-offs

- [The fan who gave the feedback may still find the app too colourful, because the measured chroma falls by only 10 to 12% and the fills get lighter] → The owner looks at the preview on a phone before the promotion. Going further is an edit of the values in one table.
- [A matched card stands out less, because its fill has the same chroma as an unmatched card's] → The border, the glow, the beam and the glowing name stay, and the preview check names this point.
- [A lighter border shines through the month-jump capsule and lowers its icon's contrast] → The capsule's story measures the icon at 3:1 or more over the card's border and beam on 24 hues. It must read the colours from the card instead of repeating them.
- [Another engine clips an out-of-gamut colour differently] → As before; the WebKit check added by `edit-tier-view-and-unify-artist-colors` stays.
