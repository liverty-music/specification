## Context

See proposal.md for the motivation. Frontend#1242 holds the measurements; this file records only the decisions the later stages depend on.

Bun 1.4.5 (2026-11-19) is a patch release cut from a branch: the Vitest compatibility for `bun test` (oven-sh/bun#44833) and the CSS parser fix (oven-sh/bun#47025) are on `main` (1.4.6-dev) and not in it; the compare API shows neither commit is an ancestor of the `bun-v1.4.5` tag.

## Goals / Non-Goals

**Goals**
- One Bun version, pinned in `.tool-versions`, that CI, mise and every image agree on, enforced by `make lint`.
- Tools (Vite, Vitest, Biome, Stylelint, Playwright) still run on Node through their own binaries; Bun installs and runs the repository's own scripts.

**Non-Goals**
- Replacing Biome's formatting with `bun fmt`.
- Removing Vite before Storybook's and Vitest's dependence on it is resolved.

## Decisions

1. **Hoisted linker, `bun.lock` replaces `package-lock.json`.** The resolved set is the same 660 versions with a different layout; a `vite build` from an `npm ci` tree and from a `bun install` tree produced byte-identical `dist/`. The isolated linker is rejected: it exposes phantom dependencies and the licence plugin runs `npm ls`.
2. **No `npx` and no `bunx`.** A missing binary must fail, not download: tools are called by their `node_modules/.bin` path or `bun run <script>`; `.npmrc` documents it.
3. **Bun pin.** `.tool-versions` is read by `setup-bun` and mise; the Dockerfile tag cannot read a file, so Renovate moves both in one `bun` group and `scripts/check-bun-version.ts` fails on a mismatch.
4. **CI image for the browser jobs.** Microsoft publishes no Playwright image with Bun; `setup-bun` needs `unzip`, which that image lacks, and an apt step would depend on the Ubuntu mirrors that failed for hours on 2026-11-11. `.github/ci-image/Dockerfile` is the Playwright image plus the Bun binary copied from the `oven/bun` image; the `ci-image` job names it after the Dockerfile's hash (`ghcr.io/<owner>/frontend-ci:<hash>`) and builds it only when that hash has no image, so a change reaches the jobs in the same run. The first name, `ghcr.io/<owner>/<repo>/ci`, had its manifest push denied; the single-segment name worked. The jobs get `packages: read` to pull. A stopgap until an official image carries Bun.
5. **`bun test` waits for the release with #44833.** Even then Vitest stays for coverage (Bun reports no branch coverage; `vitest.config.ts` enforces `branches`) and for the Storybook projects. Bun 1.4.5 fully passes 176 of 324 spec files.
6. **`bun build` waits for the release with #47025**, and needs more than the release: `public/` has no equivalent (root-absolute URLs in the entry HTML do not resolve, and a plugin `onResolve` does not reach HTML references in 1.4.5); the CSP, zone-name, app-isolation and licence Vite plugins, the PWA `injectManifest` step, PostHog source-map upload and the admin/organizer chunk routing have to be rebuilt as Bun plugins or post-build steps. A spike showed the Aurelia conventions (`@aurelia/plugin-conventions` `preprocess`) and TC39 decorators (swc `decoratorVersion: '2023-11'`) run inside a `Bun.build` plugin.
7. **Vitest and Vite stay** (owner's decision, 2026-12-22). `vitest` depends on `vite`; `@storybook/addon-vitest` and `@vitest/browser-playwright` run component tests in Vitest's browser mode; `@aurelia/storybook` supports Vite, webpack5 and rsbuild builders and none on Bun. Dropping Vite needs those component tests moved off Vitest and a non-Vite Storybook builder, or Storybook dropped. The unit specs keep Vitest in CI because `bun test --coverage` (Bun 1.5.0) reports no branch coverage, and moving them would not shorten CI, whose longest job is the Storybook one. liverty-music/frontend#1356 holds the measurements and the conditions for looking again.

## Risks / Trade-offs

- The CI image depends on GHCR and on `GITHUB_TOKEN` having `packages` scope in each job; a job that omits `packages: read` fails at "Initialize containers".
- A Renovate PR that moves only one of the two Bun pins, or the Playwright tag without `@playwright/test`, fails `make lint` instead of shipping a mismatch.

## Open Questions

None.
