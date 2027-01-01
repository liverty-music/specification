## Context

See proposal.md for why. A **built file** is a file under `/assets/`, whose name changes with its content; an app's page names the ones it needs. A **web server** is one Pod of a web app: Caddy with the files of one release in its image. The **reload** is what the app does today when a built file is missing: it loads itself again, at most once a minute.

How a release reaches a fan today:

- `fan-web` runs 2 Pods and replaces them one at a time (`maxSurge: 1`, `maxUnavailable: 0`, `minReadySeconds: 45`). The preview lane and the three other web apps run 1 Pod each and start the new one before the old one stops (`minReadySeconds: 45`). So in all of them Pods of two releases answer side by side during a rollout.
- The load balancer picks a Pod for each request (`sessionAffinity: NONE` on all five web backend services).
- Caddy answers a missing `/assets/*` file with 404 and `no-store`, in all four Caddyfiles. Before 2026-12-11 it answered with the page and 200, as liverty-music/frontend#1127 describes.
- Of 252 files under `/assets/`, 144 differ between v1.213.0 and v1.213.1, two small releases.
- The edge cache in front of `fan-web` keeps built files for a year, so a file that a browser has already fetched through the same edge location hides the problem for it. The preview and the three other apps have no edge cache.

### What was measured

All on 2026-12-28, UTC.

**Production, during the rollout of v1.214.1.** One page and its files were requested every 1.5 seconds; a query string kept the edge cache out, so a Pod answered every time. From 15:07:34 to 15:08:21 pages of both releases came back. The entry script was answered with 404 for 10 of 15 pages of the old release and for 2 of 16 pages of the new one.

**Reproduction.** `reproduction/run.sh` puts the production images of v1.213.0 and v1.213.1 behind one address that picks one at random for each request, and opens `/discovery` in fresh browsers without a service worker. Two runs of 30 loads each:

| Setup | Loads that ended on the error page |
|---|---|
| One release only | 0 of 60 |
| A rollout as today | 58 of 60 |
| The new image also carries the previous release's files | 16 of 60 |
| Every server asks a shared store for files it lacks (this change) | 0 of 60 |

The console shows the reported error: `Bootstrap failure: TypeError: Failed to fetch dynamically imported module: .../assets/discovery-route-….js`. Almost every failed load had already used its one reload. The rate is higher than a fan in production meets, because a real rollout has more Pods of one release than of the other at a time and an edge cache in front.

**The reported incident.** On the preview lane, the new Pod joined the load balancer at 13:24:22 to 13:24:34, the old one was stopped at 13:25:18 and was detached at 13:26:10. The reported 75 seconds around 13:25 lie in that window.

**Offline page.** The service worker stores `index.html`, `start-guard.js` and `config-prefetch.js` under names that do not change with the release. With the store in place but this left as it is, 4 of 9 installations during a rollout stored an `index.html` whose scripts they did not store. All 4 failed to start offline once the browser's own cache was empty; the other 5 started.

**What the logs do not show.** The load balancer's access log is off for the web apps, and PostHog has no event of the incident: an app that fails to start reports nothing. PostHog does hold `Unable to preload CSS for /assets/discovery-route-….css` on `liverty-music.app` from 2026-12-05 08:42, 4 minutes after the pin of v1.185.0. It fits the same cause; it is not proof of it.

## Goals / Non-Goals

**Goals:**

- A page works whichever release's server answers its requests, during a rollout and after it.
- One rule for all four web apps, with no step that depends on timing.

**Non-Goals:**

- Keeping an old page compatible with a newer API. The service worker's update check already brings an open app to the new release.
- Reporting failed starts to PostHog. It is worth doing, but needs a way to send before the app and its consent state exist. It is a follow-up of its own.

## Decisions

### D1. A shared store holds the built files of every release

The previous-image option fails for a reason Cloudflare's documentation states: "Keeping old files in a new release helps older pages. But new pages can still request new files from an earlier version" ([Version skew and static assets](https://developers.cloudflare.com/workers/versions-and-deployments/version-skew/)). Only a place outside the Pods can hold the new files before the first new Pod answers.

| Option | New page asks an old Pod | Page opened before the release | Judgment |
|---|---|---|---|
| **Shared store, filled before the rollout** | works | works | Chosen. Next.js: "if you just keep adding them to your existing static file folder (or CDN bucket), there will be no version skew" ([Self-hosting](https://nextjs.org/docs/app/guides/self-hosting)). Infisical, a Vite app in containers, does the same ([CDN caching](https://infisical.com/docs/self-hosting/guides/cdn-caching)) |
| Previous releases' files in the new image | 404 | works for the releases kept | 16 of 60 loads failed. Closing the gap needs two rollouts per release |
| Session affinity | works while the fan's Pod lives | 404 | Google: affinity is "best-effort" and "adding or removing backends" can break it ([Backend services](https://docs.cloud.google.com/load-balancing/docs/backend-service)). GKE also offers `STRONG_COOKIE_AFFINITY`, but a rollout removes the very Pod the cookie names |
| Switching all traffic at once (blue-green) | short window remains | 404 | Measured in `add-prod-preview-release` (D1): 17 to 25 seconds of 503 |
| Reload only | fails, as today | works after a reload | Vite documents it for files a deployment deleted ([Load Error Handling](https://vite.dev/guide/build#load-error-handling)). It cannot help while the server that answers the reload is still a random one |

### D2. Caddy asks the store for a file it lacks

A web server serves its own release's files from its image and asks the store only for a `/assets/` file it does not have. The page, its addresses, its Content Security Policy and the service worker stay as they are, and a store outage costs only what is lost today.

- **Not a load balancer route to the bucket.** GKE Gateway accepts only `Service` and `ServiceImport` as a route's backend ([GatewayClass capabilities](https://docs.cloud.google.com/kubernetes-engine/docs/how-to/gatewayclass-capabilities), `backendRef.kind`).
- **Not a separate address in the page.** It would need cross-origin rules in four Content Security Policies and a build that knows its environment, while one image serves every environment.

`reproduction/Caddyfile.proposed` is the fan app's configuration with the rule. It replaces the `@missingAsset` rule in each of the four files:

```caddyfile
@otherRelease {
	path /assets/*
	not file
}
handle @otherRelease {
	encode zstd gzip
	reverse_proxy {$ASSET_STORE:https://cdn.liverty-music.app} {
		header_up Host {upstream_hostport}
		transport http {
			dial_timeout 2s
			response_header_timeout 5s
		}
		@absent status 4xx 5xx
		handle_response @absent {
			header Cache-Control "no-store"
			respond 404
		}
	}
}
```

Only the fan app's file sends the year-long `Cache-Control` for the built files in its image; the other three answer `no-cache` today. They get the same `@assets` rule, so a built file has one header whichever server and release it comes from.

A `304` from the store passes through: a browser or an edge cache that checks its copy again must not get a 404 for a file that exists. The server test asks once with `If-None-Match`.

The default address is production's in every environment; only tests set `ASSET_STORE`, to a stand-in.

### D3. The store is a bucket of its own on the existing CDN address

`https://cdn.liverty-music.app/assets/*` serves a new private bucket through the load balancer, certificate and Google-managed reader that already serve images there. The URL map gets one path rule. No Pod needs a credential.

- **Not the image bucket.** `workflow-worker`, the organizer API and other workloads may write there. A script in the store runs on the apps' own origins, so only the release workflow may write it.
- **Production only.** The store holds the files of releases, and only the release path of `push-image.yaml` fills it. A dev web server asks the same address and gets a 404 for a build that was never released, which is today's behaviour.
- **Create-only.** The production release workflow's service account (`github-actions` of the prod project) gets `roles/storage.objectCreator` and `roles/storage.objectViewer` on the bucket. The first "does not give permission to view, delete, or overwrite objects" ([IAM roles for Cloud Storage](https://docs.cloud.google.com/storage/docs/access-control/iam-roles)), so a published file never changes.
- **No expiry.** A lifecycle rule by age would count from the first upload and could delete a file that was still shipped last week. Keeping everything adds about 3.5 MB per fan web release, about 4 GB a year at the 103 releases of the last 31 days. An expiry can be added later without changing anything else.
- **Cache.** The backend bucket follows the origin's headers (`USE_ORIGIN_HEADERS`), which caches a file only when its own headers allow it ([Caching overview](https://docs.cloud.google.com/cdn/docs/caching)), with negative caching off, so a 404 is never kept. Compression is `AUTOMATIC`, which in most cases favors brotli ([Dynamic compression](https://docs.cloud.google.com/cdn/docs/dynamic-compression)); it covers `application/javascript` and `text/css` by content type. The upload therefore sets each object's content type and `Cache-Control: public, max-age=31536000, immutable`, the header the fan web server sends for its own built files.

### D4. The release fills the store before it pins the images

Each of the four image jobs of `push-image.yaml` runs on a GitHub Release and a pre-release alike. Each takes `/srv/assets` out of the image it promotes, leaves out the `.br` copies, and uploads the files without replacing existing ones. It then loads every file from the store's public address and compares the content with the image, and the status, content type and `Cache-Control` with what D3 sets. `dispatch-prod-pin` already needs all four jobs, so a failure stops the release before production changes.

The files come from the promoted image and not from a new build, so they are the bytes production serves.

### D5. Everything the service worker stores ahead has a name that changes with its content

The build writes the offline page, `start-guard.js` and `config-prefetch.js` under `/assets/` with a content hash in the name, and the service worker answers an offline navigation with that page. The store then serves them like any other built file, so a mixed installation cannot happen. A check after the build fails when the service worker's list names a file outside `/assets/`: one rule without exceptions. `index.html` itself stays where it is and keeps `no-cache`.

### D6. The reload stays as the last resort

It still helps when a request fails for another reason or the store is unreachable. Its three scenarios are cited by `e2e/prod-build/missing-chunk.spec.ts` but are in no spec, so this change adds them. The first is renamed, because a release no longer removes a file.

### D7. The tests that fail today

- **Server** (`e2e/caddy`, CI job `caddy`): start each of the four Caddyfiles with a file that only a second server, the store, has. Tried with the shipped Caddy image: all four fail today (`Expected: 200, Received: 404`) and all four pass with D2.
- **Screen** (`e2e/caddy`): serve the build with an empty `/assets/`, so that every built file belongs to another release, and open `/discovery`. Today it ends on the error page.
- **Service worker** (`e2e/pwa`): install it while `/index.html` answers with another release's page, empty the browser cache, start offline.
- **Production, at every release**: the step "Wait until production serves the release" loads the page and every file it names throughout the rollout and fails on any answer other than 200.

### D8. Preview and approval

- **Preview: no.** The screens do not change, CI verifies every part, and when the store fails to answer, a fan gets what they get today.
- **Approval before archive: no.** Nothing visible changes and every step can be undone by reverting it. The owner's one step is the prod `pulumi up`.

### D9. A name under `/assets/` holds one content, in every app and every release

The store keeps one file per name and never replaces it (D3), so a name has to mean the same bytes wherever it comes from. Two steps of today's image build break that (measured, see "Found while implementing"), and both are removed:

- **The build writes nothing about the release into a built file.** `hog error-tracking inject` runs without `--release-name` and `--release-version`: it then adds only the chunk ID, which it derives from the file's content. The release still reaches every error report: the build finds or creates the PostHog release for the commit (`hog error-tracking release`), writes its ID into `index.html`, which is not a built file, and the app passes it to the SDK (`error_tracking.release`), which sends the same `$release_id` as before. The build fails when a built file holds a release ID.
- **Each image holds the files of its own app.** The admin and organizer images copied all of `dist/assets/`, with the fan app's files, which neither console loads; the fan image held the consoles' files. Each now takes only what its own page loads.

`--release-mode symbol-set`, which also keeps the release out of the bundle, gives every chunk a new random ID in each build, so it breaks the same rule.

## Risks / Trade-offs

- [The release that brings D2 still rolls out over Pods without it] → One last window with today's behaviour. It is cut when PostHog shows no active session.
- [An old page now stays usable longer, with an older client] → The app already asks for an update on start and on resume; API changes already have to stay compatible with the running release.
- [The store is down during a rollout] → The file is a 404 within 5 seconds and the reload applies, as today.
- [The release takes longer] → The upload skips files that exist; the first one uploads everything.
- [A removed release's files stay public] → They were public while it ran, and browsers keep them for a year already.

## Migration Plan

1. cloud-provisioning: create the bucket, its path and the access. Nothing uses them yet. The owner runs the prod `pulumi up`.
2. frontend: one release with the upload, the four Caddyfiles and the service worker change. The upload step fills the store before the pin.
3. Measure the rollout of the next release after that one: it is the first with the rule on both sides.

Rollback: release a revert of the frontend change. The store can stay.

## Found while implementing

### The asset store (cloud-provisioning)

- **Its names, for the upload of D4.** The bucket is `liverty-music-prod-asset-store` (`vars.PROJECT_ID` followed by `-asset-store`). The URL path is the object name, so `https://cdn.liverty-music.app/assets/<file>` is the object `assets/<file>`.
- **Who can write it** (prod IAM read on 2026-12-29). `github-actions` can add files but not replace or delete them. That account is used by the workflows of `backend`, `frontend` and `cloud-provisioning`, not by the release workflow alone; each of them can already push images to the prod Artifact Registry with it, so this adds no new power. Besides it, only the owner, `pulumi-cloud` and the Google APIs service agent (project `roles/editor`) can write. No workload can.
- **Applied** by the prod `pulumi up` of 2026-12-29 (update 355, succeeded at 05:58:51 UTC). The load balancer took up the new URL map about a minute later. `https://cdn.liverty-music.app/assets/none.js` answered 404 before the apply too, from the image bucket; the answer from the asset store is told apart by the missing `access-control-allow-origin` header, which only the image bucket's backend adds. An existing image under `/cdn/` still answered 200.

### Built files with one name and two contents (frontend)

Measured on 2026-12-29 by extracting `/srv/assets` from the production images and comparing files of one name. The upload of D4 would have stopped the first release that used it.

- **Across releases.** 12 files of `fan-web` kept their name from v1.214.5 to v1.214.6 and changed content. In all 12 only the PostHog release ID differed, which `hog error-tracking inject` writes into each file after the build has named it.
- **Across apps.** Within one release, 91 files had one content in `fan-web` and another in `admin-console-web` and `organizer-console-web`: only the fan image build has the key that runs the injection, and the console images also held the fan app's files. Each console's page loads two files, its own.
- **The names themselves are sound.** Across nine releases (v1.180.0 to v1.214.6), 296 names found in more than one release of the console images, whose files nothing rewrites after the build, all held one content.

### As implemented (frontend, 2026-12-29)

- **D2, two differences.** The rule sends no `header_up Host`: Caddy sets it for an HTTPS upstream and warned that the line is unnecessary. The proposed rule answered 502 when the store could not be reached, not the 404 of the spec, so each `Caddyfile` also answers 404 with `Cache-Control: no-store` for `/assets/*` in `handle_errors`.
- **D4.** `scripts/publish-assets.ts` creates objects through the Cloud Storage JSON API with `ifGenerationMatch=0`, so an upload never replaces a file, and loads every file from `https://cdn.liverty-music.app` afterwards. A name that already holds other content is found there.
- **D9.** `hog` also takes a release from the git checkout it runs in, so the build runs it outside the checkout. The image build never saw one (`.git` is not in its context), a local build with the key would have.
- **Rollout check.** `scripts/check-rollout.ts` replaces the shell loop of "Wait until production serves the release". It goes on until 30 rounds in a row serve the new release and fails on any page or file that could not be used.
- **The first rollout.** A page of the previous release names `/start-guard.js` and `/config-prefetch.js` at the root. A new server without them would answer with the page, and a failing entry script would leave a blank screen without a reload. This release therefore ships both at the root as well; 2.7a removes them once it is served.

### Verified before the merge (frontend)

- **Server and screen tests** on `main`'s four Caddyfiles: 9 failed (`Expected: 200, Received: 404` for the built file of another release; the two screen tests found no screen). With D2: all pass.
- **Service worker test** (`e2e/pwa`): both scenarios failed before (the offline page named `index-…-other` files; the app did not start offline) and pass after.
- **One name, one content.** Two builds for two commit values, with a stand-in for PostHog, differ under `assets/` in the offline page only, which has another name. The four images built from the branch, and a second fan image with changed sources, share 92 names, none with two contents. Each console image holds 3 files under `assets/`.
- **`reproduction/run.sh`** with those two fan images, 30 loads per address:

  | Address | Result |
  |---|---|
  | one release | 30 shown |
  | rollout without the asset store | 26 ended on the error page |
  | rollout with the asset store | 30 shown without a reload, no 404 |

  The offline start succeeded 3 of 3 times with one release and 3 of 3 times in the rollout with the asset store. `check-rollout.ts` passed against one release, failed naming four files against the rollout without the store, and found no unusable answer in 624 files against the rollout with it (that mixed setup never finishes rolling out, so the wait itself times out).

### The first release with the asset store (v1.215.1, 2026-12-29)

- **Published.** 173 files were uploaded and 3 were already there (fan 163 + 1, organizer 2 + 1, reception 5 + 1, admin 3), and all were loaded back before the images were promoted.
- **Rollout check** (07:44:37 to 07:50:42 UTC): 544 pages and 3728 files loaded, and it failed, as expected for this one rollout, because the servers of v1.215.0 had neither the rule nor published files:

  | File | 404 answers | Why |
  |---|---|---|
  | fan `index-qxm30p50.js`, `start-guard-1b234da6.js`, `config-prefetch-60f6176f.js`; organizer `start-guard-1b234da6.js` | 18, 18, 22, 13 | files of v1.215.1 asked of a server of v1.215.0, which has no rule |
  | fan `index-6qcrcr55.js` | 9 | the entry of v1.215.0 asked of a server of v1.215.1; v1.215.0 published nothing |

  The smoke test ran after it and passed (5 tests).
- **Production afterwards** (read-only): `https://cdn.liverty-music.app/assets/index-qxm30p50.js` answers with `content-encoding: br` and `cache-control: public, max-age=31536000, immutable`. `https://liverty-music.app` answers the organizer's entry script, which only the asset store has for that server, the same way (`server: UploadServer`, `via: … Caddy`). A file no release built is 404 with `no-store`.

### The first rollout with the rule on both sides (v1.215.2, 2026-12-29)

- **Published.** 72 fan files were uploaded and 92 were already there; the other three images changed none of their 12.
- **Rollout check:** 500 pages and 3500 files loaded with no unusable answer, and the smoke test passed (5 tests).
- **A file only the asset store has** (read-only, after the rollout): `https://liverty-music.app/assets/index-qxm30p50.js`, the fan entry of v1.215.1, answers 200 with `content-encoding: br` and `cache-control: public, max-age=31536000, immutable` (`server: UploadServer`, `via: … Caddy`).
- **2.7a.** `start-guard.js` and `config-prefetch.js` are no longer at the root; those paths answer with the page again, and no served page names them.
