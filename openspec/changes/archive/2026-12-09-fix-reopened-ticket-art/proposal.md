## Why

On a phone, opening a ticket's virtual ticket, closing it and opening a ticket again froze the tickets screen (reported on a Pixel 11, Chrome 158, 2026-12-09). In production, a headless Chromium with software WebGL reproduced it: the first opening drew, the second never did, and the page stopped answering. The cause is the renderer's teardown: closing the ticket destroys the PixiJS renderer, and PixiJS calls `loseContext()` on the canvas, which loses that canvas's WebGL context for good. The ticket keeps its view between openings, so the next opening started a renderer on the same canvas element, where `getContext` returns the lost context, and PixiJS never finished starting.

## What Changes

- Each opening of a virtual ticket draws its art on a canvas that has never held a WebGL context; a canvas a renderer has used is replaced by an identical new element before the next renderer starts.
- The "A ticket opens as a virtual ticket" requirement says the art is drawn on every opening, with a scenario for opening again after closing, which was the one case no test covered.

## Capabilities

### New Capabilities

(none)

### Modified Capabilities

- `components/infrastructure/fan/web/route/tickets`: "A ticket opens as a virtual ticket" states that the art is drawn every time and gains the scenario "Opened again after it was closed".

## Impact

- frontend only: `src/routes/tickets/virtual-ticket/virtual-ticket.ts` (a fresh canvas per renderer start) and a Playwright test with software WebGL that opens, closes and opens again three times.
- No proto, backend or infrastructure change.
