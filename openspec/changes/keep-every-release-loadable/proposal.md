## Why

A fan who opens the fan web app while a release rolls out can get the error page アプリを起動できませんでした instead of a screen. On 2026-12-28 at about 13:25 UTC Discovery was not shown on `https://preview.liverty-music.app` for about 75 seconds, and the smoke test of v1.174.9 saw an empty home page the same way (liverty-music/frontend#1127).

The cause is proven (design.md, "What was measured"): during a rollout, web servers of the old and the new release answer side by side, and each has only its own release's built files. A page from one release that asks a server of the other for a script gets a 404. The reload the app then makes meets the same two servers, and the app reloads only once a minute, so the fan is left with the error page. Production has the same problem as the preview: it was observed during the rollout of v1.214.1. Each release opens such a window, and 2026-12-28 had 12 releases and 2 pre-releases.

## What Changes

- A new **asset store** keeps the built files (everything under `/assets/`, whose names change with their content) of every release.
- A release puts its built files into the asset store before production is told to roll out. When a file cannot be put there, the release stops and the current one keeps serving.
- The web servers of the fan, admin, organizer and reception apps answer a request for a built file they do not have from the asset store. Only a file that no release built is still answered with 404.
- The service worker stores ahead only files whose names change with their content, the page it answers with offline included. Today it can store the `index.html` of the other release during a rollout, and the app then fails to start offline.
- The reload on a missing file stays as the last resort. It becomes a requirement: tests cite three scenarios for it that no spec contains.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `components/infrastructure/fan/web/global/page-delivery`: adds that the web servers of all four apps answer for the built files of every release, that a release's files are available before it rolls out, and when the running app reloads for a file that cannot be loaded. The Purpose names the built files of other releases (edited in the main spec).
- `components/infrastructure/fan/web/global/service-worker`: adds that everything the service worker stores ahead belongs to its own release.

## Impact

- **cloud-provisioning**: a bucket and its path on the existing `cdn.liverty-music.app` load balancer, and create-only write access for the release workflow. The owner runs the prod `pulumi up`.
- **frontend**: the release workflow, the four Caddyfiles, the build of the service worker, and tests.
- **Cost**: about 3.5 MB of new files per fan web release (measured between v1.213.0 and v1.213.1), so about 4 GB a year at the 103 releases of the last 31 days.
- **Analytics**: no screen and no fan action changes, so no event is added.
- Closes liverty-music/frontend#1127.
