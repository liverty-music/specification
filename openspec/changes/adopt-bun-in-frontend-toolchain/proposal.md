## Why

The frontend installs and runs its scripts with npm and `npx tsx`: a fresh install takes about 24 s and a repository script about 0.75 s to start, against 1.2 s and 0.02 s with Bun (measured in frontend#1242). The owner decided to move every part of the toolchain Bun can replace, except `bun fmt`. Some parts are not replaceable with the Bun release in use (1.4.5), so the move happens in stages, each started by a release or a decision that this repository cannot bring forward.

## What Changes

- Done (frontend#1245): `bun install` from `bun.lock`, repository scripts run by Bun, `.tool-versions` as the one Bun pin, the four Dockerfiles taking the Bun binary from the digest-pinned `oven/bun` image, Renovate grouping both pins, `npx` removed from the Makefile, hooks, CI and docs.
- In review (frontend#1248): the browser CI jobs run in a Playwright image with Bun added, built from `.github/ci-image/Dockerfile` and pushed to GHCR by a `ci-image` job.
- Waiting for Bun: `bun test` for unit specs (oven-sh/bun#44833), `bun build` with HTML imports instead of `vite build` (oven-sh/bun#47025 for CSS `@container scroll-state()`, plus a `public/` copy step and ports of the Vite plugins).
- Waiting for a decision: whether Vite can leave `devDependencies` at all, which depends on how Storybook's component tests run (today in Vitest's browser mode).
- Not planned: `bun fmt` (output differs from Biome in 379 files even with a matching config), the isolated linker (phantom dependencies; the licence plugin runs `npm ls`), `bun --check` (about 1 s gain).

## Capabilities

### New Capabilities
None.

### Modified Capabilities
None. The change is developer tooling; no behavior a user or downstream system relies on changes (the built bundle is byte-identical to the npm build, checked by comparing every file of `dist/`), so it has no delta specs and sets `skip_specs: true`.

## Impact

- `frontend` only: `package.json`, `bun.lock`, `Makefile`, `scripts/`, `.github/workflows/`, `.github/ci-image/`, the four `Dockerfile*`, `renovate.json`, `AGENTS.md`, docs.
- Production images are rebuilt by the same Dockerfiles; their content is unchanged.
