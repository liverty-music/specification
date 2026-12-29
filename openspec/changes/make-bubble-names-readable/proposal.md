## Why

On a small bubble of Discovery, a long artist name loses its end and nothing shows that something is missing: "ASIAN KUNG-FU GENERATION" is drawn as "ASIAN / KUNG-FU / GENERAT". Among the 6,012 artists production offers to fans, 45 names are cut this way on the smallest bubble (radius 30 px), and 2 even on the largest (45 px). A fan can take the shortened name for the real one.

Fans who use a screen reader get no name at all: the bubble field is one element with a fixed description, and moving between bubbles with the arrow keys announces nothing.

## What Changes

- **Names follow the bubble's round shape.** A name may take up to 5 lines, wide in the middle and narrow at the top and bottom, instead of 3 lines of equal width. It keeps today's font sizes, 38% of the radius down to 10 px. On the smallest bubble 6 of the 6,012 names are still too long, instead of 45.
- **Words stay whole where they can.** A word is broken over two lines only when the name does not fit otherwise at 10 px. Today it happens in 13% of the measured pairs of a name and a bubble size ("BIGM / AMA", "UVERwo / rld"), afterwards in 0.6%.
- **A name that still does not fit ends in "…"**, so the fan sees that it goes on.
- **Every artist bubble is a button for assistive technology**, named by the whole artist name. A screen reader reads the name of the bubble the fan moves to, and the fan can follow the artist from there.
- **Unchanged:** the size, number, colours and movement of the bubbles, what a tap does, and when a name fades in.

No new analytics event is needed: the change adds no fan action, and a follow from a bubble is already counted by `artist.follow.guest` and the backend's `follow.created`.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `components/infrastructure/fan/web/route/discovery`: how a bubble shows a name of any length, and what assistive technology and the keyboard get from the bubble field.

## Impact

- **frontend**: the label layout and painting (`sprite-paint.ts`), the bubble canvas (`artist-bubbles.html`, `artist-bubbles.ts`), and their tests.
- No proto, backend, database, translation or infrastructure change.
