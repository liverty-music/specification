## Context

Part of the series that rewrites fan web requirements as behaviour. No code changes.

- Release: Preview none. Tests only, no release.
- Approval before archive: not needed.
- Analytics: no event.

## Decisions

Platform choices that the removed requirements held, recorded here:

- `html` and `body` are a frame that does not scroll (`block-size: 100%`, `overflow: hidden`,
  `overscroll-behavior: none`); `app-shell` owns the height (`100dvh`); each page scrolls its own host and
  lists use `overscroll-behavior: contain`.
- Overlays use the top layer (popover or `showModal`) so that they take no room in the shell grid.
- `/config.json` holds `environment` (`dev`, `staging`, `prod`), `apiBaseUrl`, `zitadelIssuer`,
  `zitadelClientId`, `zitadelOrgId`, `vapidPublicKey`, `previewArtistIds`, `previewArtistNames`, `logLevel`
  and optional values such as `rpcTimeoutMs`. The schema in `shared/config/app-config.ts` is the contract.
- Timetable and My Artists abort their previous request with an `AbortController` before it starts the next one.
