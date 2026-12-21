# Tasks

All tasks are in `frontend`. Groups 3 to 5 start only when the release or decision named in their heading exists; until then they stay unchecked.

## 1. Install and scripts on Bun (frontend#1245, merged)

- [x] 1.1 Replace `package-lock.json` with `bun.lock` (hoisted linker), run the repository scripts with Bun, drop `tsx`; verified: `vite build` from an `npm ci` tree and from a `bun install` tree give the same sha256 for every file of `dist/`, the licence chunk included
- [x] 1.2 Pin Bun in `.tool-versions`, take the binary from the digest-pinned `oven/bun` image in the four Dockerfiles, add `scripts/check-bun-version.ts` and the Renovate `bun` group; verified: all four images build locally (107 s, 60 s, 59 s, 24 s) and run `verify:build-templates`, `verify:bundle-isolation` and `verify:reception-bundle`
- [x] 1.3 Remove `npx` from the Makefile, pre-commit hook, CI and docs, and install the pinned Bun in the CI jobs; verified: every CI check passed on the pull request and on `main` after the merge (`Push on main`, `Deploy Frontend`)

## 2. CI image with Bun (frontend#1248)

- [x] 2.1 Build `.github/ci-image/Dockerfile` (Playwright image plus the Bun binary) in a `ci-image` job named by the Dockerfile's hash, run the four browser jobs in it with `packages: read`, add `scripts/check-ci-image.ts` and bind the Playwright tag to `@playwright/test` in Renovate; verified: `ci-image` pushed `ghcr.io/liverty-music/frontend-ci:<hash>` and E2E (both shards), Production Build Checks and Storybook Component Tests passed in it
- [x] 2.2 Get Smoke and phone E2E green: the onboarding test `e2e/functional/artist-image-ui.spec.ts:331` ("5.2a: detail sheet shows the hero image when the artist has a hero") passed only on retry, which `failOnFlakyTests` counts as failure in CI; fix it from its cause (`playwright.config.mjs:32-36` forbids retrying it away) and verify the Smoke job passes on the pull request without a retry. Done: the cause was a click racing the card's deal-in animation; every card click goes through `clickCard` (`e2e/support/timetable.ts`). With the CPU throttled 8x the test failed 20 of 30 runs before and 0 of 30 after; Smoke passed on the pull request at 97cb32a3
- [x] 2.3 Record in AGENTS.md what unblocks `bun build` (commit a265960a, still local) and merge #1248; verified: `gh pr view 1248 --json state,mergedAt,mergeCommit` shows MERGED and the `ci-image` job passes on the `main` push (the image already exists, so it only checks the manifest). Done: #1248 merged as fa592a97. `ci.yaml` has no push trigger, so `ci-image` was verified by a manual run on `main` (run 48439475809, success). The merge answered 502 and delivered no push event, so frontend#1251 (merged as 4de309fa) rebuilt all four images

## 3. `bun test` for the unit specs (starts when Renovate raises Bun to the release containing oven-sh/bun#44833)

- [x] 3.1 Re-run the #1242 evaluation on that release and record in #1242 how many of the 324 spec files pass under `bun test` with the jsdom preload, per Vitest project (`unit`, `unit-node`, `scripts`); verified: the comment lists the counts and the wall-clock of each project under `bun test` and under Vitest on the same load Done 2026-12-21: Bun 1.5.0 (2026-12-18) contains both #44833 and #47025 (compare API `ahead`); the owner asked to move at once instead of waiting for Renovate, so #1340 raised `.tool-versions` and the five `oven/bun` tags to 1.5.0 (merged as 6729782f). Result in https://github.com/liverty-music/frontend/issues/1242#issuecomment-7900176373: 365 of 366 `unit`/`unit-node` files and 10 of 10 `scripts` files pass; the one failing file read a Vitest-only setting. Wall-clock `bun test` 0.60x and 0.73x of Vitest in A B B A pairs under load 7 to 14.
- [ ] 3.2 Move the projects that pass completely to `bun test`, keep Vitest for coverage (`branches` is enforced in `vitest.config.ts`) and for the Storybook projects; verified: the spec count equals the count Vitest ran before the move, and `bun run test` finishes faster by the measured amount in 3.1

## 4. `bun build` instead of `vite build` (starts when the Bun release containing oven-sh/bun#47025 is raised by Renovate)

- [ ] 4.1 Retry the spike on that release (Aurelia `preprocess` and the swc decorator transform in a `Bun.build` plugin, entry `index.html`); verified: `src/components/timetable-grid/month-jump.css` builds, and the list of other blocking errors is recorded in #1242
- [ ] 4.2 Add a build script that copies `public/`, resolves the root-absolute URLs of the three entry HTML files, and writes `admin/` and `organizer/` chunks to their own directories; verified: `scripts/verify-bundle-isolation.ts` and `verify:build-templates` pass on its output
- [ ] 4.3 Port the CSP, zone-name, app-isolation and licence plugins (the `virtual:` modules as Bun plugins), run `workbox-build` for the service worker precache and `hog error-tracking inject` and `hog error-tracking upload` (the `hog` npm package, which replaces the retiring `posthog-cli`) for the source-map upload after the bundle; verified: the precache manifest holds no admin or organizer file, and a source map of the built bundle appears in PostHog Error Tracking for the release
- [ ] 4.4 Switch the Dockerfiles, `make check` and CI to the Bun build and keep `vite` only for Vitest and Storybook; verified: the Playwright smoke, onboarding and e2e projects pass against the Bun-built app served as production serves it, and a read-only check of the deployed prod app after the release loads each of the three apps and registers the service worker

## 5. Whether Vite can leave `devDependencies` (decision after group 4)

- [ ] 5.1 Evaluate how Storybook's component tests could run without Vitest's browser mode and which builder `@aurelia/storybook` would use on webpack or rsbuild, and write the options with their cost into #1242; verified: the comment names the number of stories (135 `*.stories.ts` files) that would move and one prototype run of a story with the chosen path
- [ ] 5.2 The owner decides: keep Vite for Storybook and Vitest, or move them; record the decision in design.md decision 7 and close or file the follow-up
