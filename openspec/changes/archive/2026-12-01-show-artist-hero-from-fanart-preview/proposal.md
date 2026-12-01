## Why

The artist image at the top of the concert sheet is slow and arrives abruptly. Measured on prod (v1.180.0, 5 Mbps, 100 ms round trip), a sheet shows an empty grey box for about 3.3 seconds: the browser fetches the 1920x1080 original from fanart.tv (263 KB to 1 MB), and after it arrives the page stops drawing for about 200 ms, so the 250 ms fade shows as a single frame. The box is also flat grey, which reads as broken.

fanart.tv publishes smaller copies of every image at a documented URL (`/bigpreview/`, at most 400 px, 9 to 26 KB in the four artists measured; `/preview/`, at most 200 px). Using one removes most of the transfer without any new storage, job or infrastructure.

## What Changes

- The concert sheet's hero image is requested from fanart.tv's `/bigpreview/` copy instead of the original, and the app opens its connection to `assets.fanart.tv` at start-up so the first sheet does not pay for it.
- The hero's box shows the shared skeleton treatment until the image has loaded, and the image fades in only after it has been decoded, so the fade is not swallowed by the decode.
- A hero image that fails to load is removed instead of leaving the skeleton on screen.
- The hero gets a Storybook story, so the loading, loaded and failed states, and the difference between the preview and the original, can be checked without the full app. There is none today.

Not changing: the fanart data the backend stores, the proto, and where images are hosted. Re-hosting images on the app's own CDN is left for later, only if this is not enough.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `components/infrastructure/fan/web/global/concert-sheet`: adds a requirement for the hero image: its preview size, its loading and fade, its failure and reduced motion. The existing "Concert Sheet Hero Image" requirement is unchanged.

## Impact

- frontend: `src/components/concert-sheet/concert-sheet-hero.*`, `src/entities/artist.ts` (a pure function that derives the preview URL), `index.html` (one `preconnect` line), a new story and a unit spec.
- No backend, proto or infrastructure change. The Content-Security-Policy already allows `assets.fanart.tv` for images.
- Acceptance is judged by eye as well as by measurement: a 400 px image shown at 390 CSS px is softer on a 2x or 3x screen. If it is not good enough, the size is one constant to change (design.md).
