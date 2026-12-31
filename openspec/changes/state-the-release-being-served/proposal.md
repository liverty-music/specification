## Why

On 2026-12-31 the owner checked the held release v1.219.0 of the fan app on `https://preview.liverty-music.app`, and Settings said v1.218.0, the release fans had. Nobody could tell which release was being tried, and the analytics events of the check were counted under the wrong release. The behaviour is fixed in production (liverty-music/cloud-provisioning#1025), but no requirement states it, so a later refactor can lose it unnoticed.

## What Changes

- The preview address and the production address each state the release they serve: the fan web app's Settings and analytics events name that release, and a held release never changes what the production address states.
- A backend process states the release it runs in its traces and analytics events, so a failed request of a held fan API is not counted under the release fans use.
- The version row of Settings, which exists and which the analytics requirement already refers to, gets a requirement: it shows the release and copies it on a tap.
- The existing tests are bound to the new scenarios. A test is added where none checks one. No product code changes.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `components/infrastructure/fan/web/global/app-shell`: a new requirement that each address states the release it serves.
- `components/infrastructure/fan/web/route/settings`: a new requirement for the version row.
- `components/infrastructure/backend/process/trace-propagation`: a new requirement that a trace names the release that recorded it.

## Impact

- **cloud-provisioning**: `scripts/__tests__/candidate-release-version.test.ts` gets the `@spec` annotations and a check of where the fan API reads its version. Test only.
- **frontend**: a test of the version row. Test only.
- **Analytics**: no new event. The change adds no screen and no fan action; it states which release the existing events name.
- No proto, backend code, database or infrastructure change, and no release.
