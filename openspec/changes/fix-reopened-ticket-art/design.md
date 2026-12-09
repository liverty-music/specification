## Context

`virtual-ticket` keeps its view when the dialog closes and attaches it again on the next opening (`attached()` and `detaching()`, `leaveSheet()` puts the DOM back as the template made it). `detaching()` destroys the PixiJS `TicketRenderer`, whose `destroy()` ends in `GlContextSystem.destroy()`, which calls `WEBGL_lose_context.loseContext()` (pixi.js 8.23.0, `rendering/renderers/gl/context/GlContextSystem.mjs`). The template's `<canvas ref="canvas">` is not recreated, so the second `TicketRenderer.create` calls `getContext('webgl2')` on a canvas whose context is lost; the HTML specification returns the same lost context, never a new one, so `app.init` does not complete.

## Decisions

### D1. A new canvas element per renderer start, not a restored context

Replace the used canvas with `canvas.cloneNode(false)` just before the next renderer starts, and point `canvas` at the clone. Alternatives rejected: calling `restoreContext()` (it is asynchronous, and PixiJS's own destroy already removed its listeners); passing `removeView: true` (the template owns the element, and the `ref` would dangle); recreating the whole view (the view is kept on purpose so the ticket opens at once). The sheet renderer already makes a new canvas per start, so only the front's art canvas needs this.

## Risks / Trade-offs

- A clone copies attributes but not listeners; the canvas has none (the art is drawn under DOM text, `aria-hidden`).
