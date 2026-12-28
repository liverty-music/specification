Order: cloud-provisioning, then frontend, then specification.

## 1. cloud-provisioning: the asset store (components/infrastructure/fan/web/global/page-delivery)

- [ ] 1.1 Add the asset store of design.md D3 to `ObjectStorageComponent`: a private bucket, a backend bucket with `USE_ORIGIN_HEADERS`, negative caching off and compression `AUTOMATIC`, the reader grant for the load balancer's Google-managed service account, and the URL map path rule `/assets/*`. Grant the `github-actions` service account object create and object read on this bucket only. Verify with a unit test that the path goes to the new bucket, every other path still goes to the image bucket, and no other member can write to it
- [ ] 1.2 Set `ASSET_STORE` to `https://cdn.dev.liverty-music.app` for the four web Deployments in the dev overlay. Verify with `kubectl kustomize` of both overlays that prod renders unchanged
- [ ] 1.3 Describe the asset store in `docs/runbooks/prod-image-tag-pinning.md`: what fills it, why a release stops when it cannot, and what a rollout now guarantees ("How a fan never sees a failed request"). Merge
- [ ] 1.4 Owner step: run the prod `pulumi up`. Verify read-only that `https://cdn.liverty-music.app/assets/none.js` answers 404 and that an existing image under `/cdn/` still loads

## 2. frontend: serve and fill (components/infrastructure/fan/web/global/page-delivery, components/infrastructure/fan/web/global/service-worker)

- [ ] 2.1 Add the server test of design.md D7 for the four Caddyfiles, annotated with "Built file of another release" (ask for it a second time with `If-None-Match` too: 304, not 404) and "File that no release built", and the screen test, annotated with "App opened while a release rolls out" and "Page opened before a release" (open a second screen in the running page). Run them on `main`'s Caddyfiles and quote the failures; replace the `@missingAsset` rule by the rule of D2 in all four and quote the passes
- [ ] 2.2 Write the offline page, `start-guard.js` and `config-prefetch.js` under `/assets/` with a content hash (D5), in all four apps where they are used, and answer offline navigations with that page. Make `verify-precache` fail on any listed file outside `/assets/`. Verify with a test in `e2e/pwa` annotated with both scenarios of the service worker's delta that fails before the change and passes after it
- [ ] 2.3 Write the upload as a script with unit tests: take `/srv/assets` out of an image, leave out `.br` copies, upload without replacing, with the content type and `Cache-Control` of D3, load every file back and compare status, content type, `Cache-Control` and content. Annotate the tests with "All files are available" and "A file is not available". Call it in the four image jobs of `push-image.yaml` on a release, before the image is promoted
- [ ] 2.4 Make "Wait until production serves the release" load the page and every file it names throughout the rollout, past the edge cache, for the fan and the organizer app, and fail on any answer other than 200. Verify against `reproduction/run.sh`'s mixed setup that it fails, and that it passes with one release
- [ ] 2.5 Rename the first citation in `e2e/prod-build/missing-chunk.spec.ts` to "The file of the opened screen cannot be loaded", and correct the comments that say a release removes the previous files (`reload-for-missing-files.ts`, `start-guard.js`, the Caddyfiles, `verify-precache.lib.ts`)
- [ ] 2.6 Run `reproduction/run.sh` with two images built from this branch and record in design.md that no load ends on the error page and every offline start works
- [ ] 2.7 Merge and release when PostHog shows no active session. This rollout still has servers without the rule, so the check of 2.4 may fail once; record what it saw. Verify read-only that a file of this release answers from `https://cdn.liverty-music.app/assets/` with brotli and a year of caching, and that `https://liverty-music.app` serves a file of an older release that only the asset store has, once one exists
- [ ] 2.8 At the next release, the first with the rule on both sides, verify that the check of 2.4 passes over the whole rollout and record its counts in design.md

## 3. specification: the Purpose of one spec

- [ ] 3.1 Extend the Purpose of `fan/web/global/page-delivery` in the main spec: it also holds that the web servers of the four apps answer for the built files of every release, and when a release may roll out. A delta cannot change a Purpose. Verify with `openspec validate --specs --strict`
