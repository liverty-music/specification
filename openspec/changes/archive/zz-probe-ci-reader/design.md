## Context

See proposal.md for the measurements. Today the hero (`concert-sheet-hero`) takes the artist's `fanart.artistBackground` URL as the backend returns it: an original, 1920x1080, from `assets.fanart.tv`. The hero already fades its `<img>` in on the `load` event (the shared `image-arrive` utility, shipped in v1.174.0), and the page's Content-Security-Policy already lists `assets.fanart.tv` under `img-src`.

fanart.tv's API description (`openapi.json`, "Image URLs and Previews") says every image is also served at `/bigpreview/` (at most 400 px) and `/preview/` (at most 200 px), reached by replacing the `/fanart/` path segment of the original URL and keeping the rest. Measured on four artists: bigpreview 400x225, 9 to 26 KB; preview 200x112, 3 to 8 KB. The originals of six artists were 263 KB to 1 MB.

The remaining wait after the size is removed is the connection: from this machine DNS 0.11 s, TCP 0.41 s, TLS done at 0.74 s, first byte at 1.05 s; a second request on the same connection gets its first byte at 0.31 s.

## Goals / Non-Goals

**Goals:**
- The hero image arrives in tens of kilobytes, its first request does not pay for connection set-up, and its box never looks broken while it waits.
- The fade is visible. After this change a sampled opacity passes through values between 0 and 1.
- The hero can be checked in Storybook in each of its states.

**Non-Goals:**
- Serving images from the app's own CDN, or storing them. Open question 1 below says when to revisit.
- A blur-up (preview first, original after). Possible later if the preview's softness is judged too much.
- Changing what the backend stores or returns.

## Decisions

### 1. The preview address is derived in the frontend, by a pure function

`entities/artist.ts` gains a function that, for an address on `assets.fanart.tv` whose path starts with `/fanart/`, returns the address with that first segment replaced by the segment the size constant names (`/bigpreview/` as planned); any other address is returned unchanged. The hero's address goes through it in `eventBackgroundUrl` (`concert-sheet-utils.ts`); `bestBackgroundUrl` keeps returning the original for any caller that needs it. The size is one named constant, so changing to `/preview/` (200 px) is a one-line change that the requirement still allows. Serving the original, even after a preview (a blur-up), contradicts the requirement ("never as the original") and needs its own change that amends it first.

Alternatives: the backend returns the preview address (a proto or mapping change and a release of the backend for what is a vendor URL convention; rejected). Self-hosted WebP on the app's CDN (removes the last 0.3 s, but needs a download, a resize, storage, a backfill and a rights decision; kept as a later option).

### 2. Open the connection at start-up

`index.html` gets `<link rel="preconnect" href="https://assets.fanart.tv">` beside the existing preconnects. It carries no `crossorigin` attribute: the hero's `<img>` is a no-CORS request, which uses the credentialed connection pool, and `preconnect` without `crossorigin` opens that one. Evidence: 0.74 s of the 1.05 s to the first byte is set-up, and a reused connection cuts the first byte to 0.31 s.

### 3. The fade starts after the decode

On `load` the component calls `decode()` on the image and marks it loaded when that settles (a rejected decode still marks it loaded, as the image is already there). Evidence: after `load`, frames were 130 to 200 ms apart on this machine without CPU throttling, so a 250 ms fade shows as one jump. The `<img>` keeps `decoding="async"`.

### 4. The hero has three states on its host element

The component reflects `loading`, `loaded` or `failed` on its host as `data-state`. CSS draws the shared `skeleton` on `loading`, shows the image on `loaded` and sets `display: none` on `failed`. On `failed` the hero also sends a `hero-failed` event to the sheet, which leaves the hero out of its content for that address (a `display: none` element would still take the sheet's `flow` gap above the next section); `open()` clears that, so the next event tries its image again. The skeleton comes from the shared class, so the hero's own rule sets `background-color` only (a `background` shorthand would reset the shimmer image). An empty `src` is `loading` and renders no `<img>` (an `<img src="">` fires `error` in browsers), which also lets a story hold the image back. The `error` path logs a warning with the address, so a changed fanart.tv URL scheme shows up in the logs instead of silently dropping every hero. There is no fallback to the original: a missing dependency fails visibly (the hero is removed), it does not get served by a second path that hides the fault.

### 5. Tests and the story

- Unit spec for the pure function (scenarios "Small copy requested", "Other image host"), annotated `@spec`.
- `concert-sheet-hero.stories.ts` (the hero has none today; `concert-cover` is the model): `Loading` (starts with an empty `src` and a button that sets an inline image, showing the skeleton, then the fade), `Loaded`, `Failed` (an address that cannot load), and a story tagged `reduced-motion` that reads `matchMedia` and asserts the motion that matches. The play functions carry the `@spec` annotations of the scenarios they cover. All of these use inline images, so they need no network.
- A `PreviewAndOriginal` story shows the same artist's `/bigpreview/` and original side by side on a 390 px column, from real fanart.tv addresses, for judging the softness by eye. It asserts nothing, since it depends on a third party.

### 6. Production check

After the release is live, a read-only Playwright run in a 390x844 phone context loads the timetable as a guest with followed artists seeded in `localStorage`, opens a concert sheet and records the hero request and the hero's opacity. It must show: the request path contains the constant's preview segment (`/bigpreview/` as planned), the response is under 30 KB, and opacity sampled each frame after `load` passes through a value between 0.05 and 0.95.

## Risks / Trade-offs

- [A 400 px image is soft on a 2x or 3x screen] → judged by eye in the `PreviewAndOriginal` story and on a phone; the size is one constant, and a blur-up is a later change that amends the requirement.
- [fanart.tv changes or removes the preview paths] → the hero is removed and a warning is logged (decision 4); the prod check and the log show it.
- [The first byte still takes about 0.3 s once connected, and up to 1 s on a cold connection if `preconnect` is ignored] → measured after release; the own-CDN option below is the remedy.
- [Rights] → the images are shown as they are today, from fanart.tv's own host at a URL its API description recommends; nothing is stored or re-served by the app.

## Open Questions

1. Whether to self-host later. Revisit only if the production check shows the first-byte wait still reads as slow; openapi.json states the API's licence as Creative Commons Attribution 3.0 while the terms page says copyright stays with each owner, and neither says whether re-serving is allowed, so the owner would need fanart.tv's answer first.
