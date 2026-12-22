## Why

The frontend installs and runs its scripts with npm and `npx tsx`: a fresh install takes about 24 s and a repository script about 0.75 s to start, against 1.2 s and 0.02 s with Bun (measured in frontend#1242). The owner decided to move every part of the toolchain Bun can replace, except `bun fmt`. Bun 1.4.5 could not replace every part, so the move happened in stages; Bun 1.5.0 (2026-12-18) brought what `bun test` and `bun build` needed.

## What Changes

- Done (frontend#1245): `bun install` from `bun.lock`, repository scripts run by Bun, `.tool-versions` as the one Bun pin, the four Dockerfiles taking the Bun binary from the digest-pinned `oven/bun` image, Renovate grouping both pins, `npx` removed from the Makefile, hooks, CI and docs.
- Done (frontend#1248): the browser CI jobs run in a Playwright image with Bun added, built from `.github/ci-image/Dockerfile` and pushed to GHCR by a `ci-image` job.
- Done (frontend#1342): `bun test` runs the unit specs locally and in CI; Vitest stays the coverage gate.
- Done (frontend#1344, #1346, #1350, #1354; released as v1.206.6): `scripts/build.ts` builds the three apps, the service worker and the source maps with Bun instead of `vite build`.
- Decided (2026-12-22): Vitest and Vite stay, for Storybook's component tests, branch coverage, the dev and preview servers and the reception app's build (frontend#1356 says when to look again).
- Not planned: `bun fmt` (output differs from Biome in 379 files even with a matching config), the isolated linker (phantom dependencies; the licence plugin runs `npm ls`), `bun --check` (about 1 s gain).

## Capabilities

### New Capabilities
None.

### Modified Capabilities
None. The change is developer tooling; no behavior a user or downstream system relies on changes (`bun install` alone left every file of `dist/` identical; the Bun build changes the chunk names and contents, not what the apps do, checked by the Playwright projects against the built app), so it has no delta specs and sets `skip_specs: true`.

## Impact

- `frontend` only: `package.json`, `bun.lock`, `Makefile`, `scripts/`, `.github/workflows/`, `.github/ci-image/`, the four `Dockerfile*`, `renovate.json`, `AGENTS.md`, docs.
- Production images hold the output of the Bun build; the reception image still holds Vite's.
