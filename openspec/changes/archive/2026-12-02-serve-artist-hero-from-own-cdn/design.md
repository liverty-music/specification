## Context

See proposal.md for why. What exists today:

- The image catalog (fanart.tv) data is cached in `artists.fanart` (JSONB: `id`, `url`, `likes`, `lang` per image) by the daily `artist-image-sync` CronJob and by the `artist.created` consumer. Both run as static binaries on `distroless/static`, without libvips.
- The series cover pipeline already owns what a hero needs: the served bucket behind Cloud CDN at `cdn.liverty-music.app` (private bucket, load balancer, objects written under `cdn/`), `GCSStorer.Put` (sets `Cache-Control: public, max-age=31536000, immutable`), a libvips (govips) processor behind the build tag `vips`, and a Docker target (`vips-builder` on Alpine, CGO) that no other process uses. every API workload (fan, admin, organizer, reception) already has `CDN_BASE_URL`: `validateWorkloadSettings` in `pkg/config/config.go` requires it outside local for all of them, and only the `fan-api` overlay directory documents it because the workloads share that configuration; the frontend CSP already allows `cdn.liverty-music.app`.
- Measured (6 artists, 1920x1080 originals of 227-691 KB): WebP at 780 / 1170 / 1920 px is 16-65 / 27-125 / 56-241 KB at q75 (26-96 / 47-189 / 102-369 KB at q85). Encoding takes 0.1-0.4 s per width with libvips, against 1.5-11 s for AVIF. On production, 1,823 of 5,859 artists have a background image; `artists.fanart` holds no `copyright` fields.
- The concert sheet fills the screen's full width (`bottom-sheet` has no maximum width) and the hero bleeds to the sheet's edges, so the hero's display width is the viewport width.
- Dev is stopped; every check runs in production, read-only.

## Goals / Non-Goals

**Goals:**

- The hero the fan sees is sharp on a phone (up to 390 css px at 3x) and on a wide window (1440 px at 1x), and arrives from the app's own CDN host.
- One process owns the whole copy lifecycle (make, replace, remove) and converges on its own after any partial failure.
- Production gets its heroes by the job's first run, with no manual backfill tool.

**Non-Goals:**

- AVIF, JPEG XL, `<picture>` with several formats, and any image other than the background (`artist_thumb`, `music_banner`, `logo`).
- Per-image copyright storage, takedown requests to or from fanart.tv, and the admin and organizer apps' use of the hero.
- Capping the bottom sheet's width on large screens (a layout question of its own; the hero follows whatever width the sheet has).

## Decisions

### 1. A dedicated daily CronJob, `artist-hero-mirror`

Place: `cmd/job/artist-hero-mirror` in backend, built from `vips-builder` as a new Docker target on Alpine with `vips` (the same base and libvips major as `series-image-consumer`, as the Dockerfile requires), started by a CronJob at `30 10 * * *` UTC (19:30 JST, 30 minutes after `artist-image-sync` so a new check has landed). `concurrencyPolicy: Forbid`, `backoffLimit: 0`, `ttlSecondsAfterFinished` and history limits as `artist-image-sync`, `activeDeadlineSeconds: 7200`, `terminationGracePeriodSeconds: 120` with `SHUTDOWN_TIMEOUT=90s`, requests 250m CPU / 256Mi, limits 1 CPU / 512Mi (libvips decodes a 1920x1080 original to about 6 MB and holds four resized copies), ephemeral-storage 256Mi.

Alternatives:

- **Make `artist-image-sync` and the `consumer` image libvips-capable.** Rejected: `consumer` runs every event handler of the backend, so moving it to Alpine with CGO changes the base of an unrelated process, and the cron and the consumer would each need it.
- **Publish an event after `UpdateFanart` and handle it in `series-image-consumer`.** Rejected: a new JetStream subject, durable, KEDA trigger and handler for something that has no latency need. A fresh artist gets its hero on the next daily run, and the same job covers backfill and steady state with no second path.
- **Make the images on demand at the CDN edge (an image proxy).** Rejected: a new always-on component and an origin load per cache miss, for 1,823 images that change rarely.

Run time: about 1.5 s per artist (download 0.5 s, encode 0.6 s, four uploads), so the 1,823-artist backfill takes about 45 minutes, inside one run (cap: 2000 processed artists).

### 2. One nullable column, `artists.hero_fanart_image_id TEXT`

`ListHeroCandidates` reads every artist with a background or a hero (about 1,823 rows) and the use case decides who needs work; a cap on the read would let current heroes starve the artists that need one, so the cap (2000) applies to artists the use case acts on.

Why a column on `artists`: the fan API reads an artist's row everywhere it returns an artist, so the URL's input comes with no join; `artists` already carries sync state (`fanart_synced_at`, `official_site_checked_at`); the URL is built from this recorded id, not from `BestByLikes(fanart)`, so after a daily check changes the best background the API keeps pointing at the copy that exists until the job replaces it. The name says whose id it is (`series_image_id` elsewhere is a UUID foreign key; this is the catalog's numeric string, for example `"10361"`).

Alternatives:

- **A table `artist_hero_images` (1:1, like `artist_official_site`).** Right when a hero needs more state (formats, sizes, a status); it needs a join in every artist read for one value today. Moving from the column to a table later is one small migration.
- **A marker inside `artists.fanart`.** Rejected: `UpdateFanart` replaces the whole JSONB with the catalog response on every check, which would erase our state, and the column mixes the vendor's data with ours.
- **No state, the bucket's contents are the state.** Rejected: the fan API cannot list objects per request, and returning an address that may not exist makes the response a guess.

The column is added with `ALTER TABLE artists ADD COLUMN hero_fanart_image_id TEXT` and a `CHECK (hero_fanart_image_id ~ '^[A-Za-z0-9_-]{1,64}$')` (it becomes part of an object key; see decision 4). A nullable column without a default does not rewrite the table. `schema.sql` and its column comment are updated with it; the migration is applied to production when the backend PR merges.

### 3. Order of effects: store the new images, delete the old, record last

`MirrorHero`: `ArtistHero.Store` (new), `ArtistHero.Delete` (old, when there is one), `Artist.UpdateHero` (new). Removal: `ArtistHero.Delete`, then `UpdateHero(none)`; it applies to a hero whose catalog image id is no longer among the artist's listed backgrounds, also when the new best background is skipped as unusable (an id still listed is kept while no new hero can be made). Every step is idempotent, and the recorded id changes only at the end, so a failure at any step leaves `hero_fanart_image_id` naming the previous hero and the next daily run makes the same change again. With the other order (record, then delete), a failed delete would leave unreferenced images served forever, since the recorded id no longer names them, which defeats the removal of an image fanart.tv has withdrawn.

The cost is a short window in a replacement, between the delete and the record, in which the API names images that are gone. The frontend removes a hero that fails to load (existing behavior), and CDN copies live for up to a day (decision 4), so most fans still see it. A replacement happens when fanart.tv's best image changes, so it is rare.

### 4. Object layout and safety of the key

Served bucket: `cdn/artists/{artist_id}/{fanart_image_id}/{width}.webp`, written by a new `ArtistHeroStore` (Store, Delete) on top of `GCSStorer` (`Put` for each width; `DeletePrefix` on `cdn/artists/{artist_id}/{fanart_image_id}/`). A key that includes the catalog image id never changes content, so a replacement needs no invalidation. A removal does: the same key stops answering, and an `immutable` year-long lifetime (what `GCSStorer.Put` sets for series covers) would keep the image in the CDN and in browsers for a year. Hero objects therefore get `Cache-Control: public, max-age=86400` (`Put` takes the cache-control value as an argument; the series path keeps its constant), which bounds how long a deleted image can still be served to 1 day, at the cost of a conditional request per image per day. Invalidating the CDN instead is rejected: it needs `compute.urlMaps.invalidateCache`, a broad role for one use, and cannot reach browser caches. `{fanart_image_id}` comes from an external API and goes into an object key, so the use case accepts only `^[A-Za-z0-9_-]{1,64}$` and treats any other value like an unsafe original (a skip, logged). The URL map routes every path of the served bucket to the CDN; these images are public, like the series covers.

The 1-day lifetime holds only if the CDN honours the object's own `Cache-Control`. The served bucket's backend bucket used `FORCE_CACHE_ALL` with a 1-year TTL, which replaces that header at the edge and for browsers; the first production run showed `max-age=31536000` on objects stored with `max-age=86400`. Task 2.5 changes it to `CACHE_ALL_STATIC` (a valid origin `max-age` is kept; `defaultTtl` and `clientTtl` apply to a response without one) with `maxTtl` 1 year, so the series covers (immutable, 1 year) keep their year, and checks both.

### 5. Fetching and rendering

- `ArtistHeroSource.FetchOriginal(url)` (in `infrastructure/music/fanarttv`): HTTPS GET with a 30 s timeout; only host `assets.fanart.tv`; no redirect is followed, and a 3xx answer is a permanent skip like 404 and 410; the body is read through a 10 MB limit (stop at 10 MB + 1 byte); the status 404 or 410 is a permanent skip, any other non-2xx or a network error is `Unavailable`.
- `ArtistHeroRenderer.Render(original)` (govips, build tag `vips`, with a stub that fails like `StubSeriesImageProcessor`): the safety checks of `series_image_processor_vips.go` (magic bytes through `image.DecodeConfig`, edges at most 8000 px, pixels at most 50,000,000, before decoding) are lifted into a shared helper and reused, so the two processors cannot drift; metadata removed; four resizes with `KernelLanczos3`, `min(width, original width)` each; WebP `Quality = 80`, `StripMetadata = true`. The existing `SeriesImageProcessor` interface (a fixed thumb and large) is left alone.
- `q80`, between the measured q75 and q85. A 1280 px image falls between the measured 1170 px and 1920 px sizes, so roughly 30-150 KB (interpolated, not measured), which on 4G (10-20 Mbps) is about 12-120 ms of transfer.
- A permanent skip is returned as a typed result (not an error) so the job's consecutive-failure count never sees it; the job logs it at WARN with the artist id and the reason. Alerts (`monitoring.ts`) watch ERROR only, as for the other jobs.

### 6. Proto and how each value reaches the screen

`proto/liverty_music/entity/v1/artist.proto`:

```proto
message Fanart {
  // ... existing fields ...
  // The app's own copies of the best artist_background, one per standard width, narrowest first.
  optional ArtistHero artist_hero = 7;
}
message ArtistHero { repeated ArtistHeroImage images = 1; }
message ArtistHeroImage {
  Url url = 1;           // https://{CDN host}/cdn/artists/{artist_id}/{fanart_image_id}/{width}.webp
  uint32 width = 2;      // the width it is offered at: 640, 960, 1280 or 1920
}
```

Additive and optional; `3, 4, 6` stay reserved. `pb.FromArtist` keeps its signature, because it is also called by the event encoder (`pb.NewAnnouncementEncoder`, used by the outbox in jobs and consumers, which hold no `CDN_BASE_URL`) and by the admin and organizer handlers, which hold it but need no hero. The fan-facing handlers (`artist_handler`, `concert_handler`, `follow_handler`) receive an `ArtistHeroURLBuilder` built in `api_wiring.go` from `cfg.CDNBaseURL`, next to `seriesImageURLBuilder`, and set `artist_hero` on the artists they return, with the four URLs from the CDN base, the artist id, `hero_fanart_image_id` and the fixed width list; an artist without `hero_fanart_image_id` gets none. `fan-api` therefore always has a base outside local (the check is the one named in Context) and no startup check is added; a builder with an empty base, possible only in local, returns no hero, as `SeriesImageURLBuilder.VariantURL` returns "". `artist_background` keeps being returned unchanged; the frontend stops reading it. The admin and organizer responses carry no `artist_hero`; they do not use it.

Every value the changed screens show and the field it is read from:

| screen | value | read from |
|---|---|---|
| concert sheet hero | each image's address and width | `Concert.artist.fanart.artist_hero.images[].url` and `.width` |
| Licenses and Credits | the credit's text and links | static copy in the locales; no RPC value |

The frontend maps the field into `Artist.fanart.artistHero` (`{ url, width }[]`), and `concert-sheet-utils` replaces `eventBackgroundUrl` with a function returning `{ src, srcset }` (`src` is the narrowest image, for a browser without `srcset`; `srcset` is `url width + "w"` joined by commas). The `<img>` gets `sizes="100vw"`. `fanartPreviewUrl`, `FANART_PREVIEW_SEGMENT`, the host constant and their spec are deleted, and `test/node-environment-specs.json` loses the `artist.spec.ts` entry only if that spec has no other test left.

### 7. Frontend head and the credit

- `index.html`: the preconnect to `https://assets.fanart.tv` becomes `https://cdn.liverty-music.app`; `assets.fanart.tv` leaves `img-src` (grep over `src/` first: after this change nothing may request it).
- Credit: a hand-written section on `licenses-route` under the generated list, headed by key `legal.licenses.imageCredits.title` (「画像提供」 / "Image credits"), a sentence naming fanart.tv as the source of the artist images and Creative Commons Attribution 3.0 as the licence, and two links (`https://fanart.tv`, `https://creativecommons.org/licenses/by/3.0/`) opened in a new tab with `rel="noopener noreferrer"`. The row key `settings.ossLicenses` becomes `settings.licensesAndCredits` (「ライセンスとクレジット」 / "Licenses & credits") and `nav.legalLicenses` becomes `Licenses & Credits` in both languages; a `git grep` for the old key names and `OSSライセンス` finds every remnant, and `ROUTE_MARKERS` in `scripts/verify-build-templates.lib.ts` is updated if the licenses route's marker moves.
- Component stories: `concert-sheet-hero.stories.ts` gains a story with a `srcset` hero; the licenses route gets a story for the credit section.

### 8. cloud-provisioning

A dedicated service account `artist-hero-mirror` (Workload Identity, like `series-image-consumer` in `kubernetes.ts` section 2d): Artifact Registry reader, logging, metrics, trace, Cloud SQL Client and InstanceUser, an IAM SQL user for it in `postgres.ts`, and bucket-scoped `roles/storage.objectAdmin` on the served bucket only through a new input of `ObjectStorageComponent` (`artistHeroMirrorSaEmail`), with no access to the internal bucket. Alternative: run as `backend-app` (what the other CronJobs use) and grant it the served bucket; rejected because it would give the API and every job write access to the public image bucket. The Kubernetes side: `ServiceAccount`, a CronJob base under `k8s/namespaces/backend/base/cronjob/artist-hero-mirror/` with `STORAGE_BUCKET` and the database variables, overlays for dev and prod (prod pins the image as `artist-image-sync` does), and an entry in `monitoring.ts` for ERROR logs of `artist-hero-mirror`. The job's database user holds nothing until a backend grant migration names it (the comment of `20261012230000_grant_series_image_consumer_app_schema.sql`: every grant loop names its roles, and the loop skips a role that does not exist yet). A new migration grants `artist-hero-mirror@%.iam` only what the job uses: `USAGE` on schema `app`, `SELECT` on `app.artists` and `UPDATE (hero_fanart_image_id)` on `app.artists`, with no default privileges. It must apply after the IAM SQL user exists, so the production `pulumi up` (task 2.4) comes before the backend merge; otherwise the loop finds no role, the migration is recorded as applied, and the grant never happens.

### 9. Race and locking

No condition-then-act write needs a row lock: the job is the only writer of `hero_fanart_image_id` (a CronJob with `concurrencyPolicy: Forbid`), `UpdateHero` changes that one column, and `UpdateFanart` does not touch it. If `Artist.UpdateMBID` replaces an artist's images while the job holds the old ones, the next daily run sees a different best background and replaces the hero.

## Risks / Trade-offs

- [The terms do not say whether storing and re-serving is allowed] → the API declares CC BY 3.0 and the credit is shown; a withdrawn image leaves the hero after the artist's images are checked again (`artist-image-sync` checks a followed artist every 7 days, at most 500 artists a day, and never checks an artist nobody follows again) plus the next daily run plus 1 day of caching (decisions 3 and 4); a hero's image can be removed at once by editing the cached `fanart` and starting one job run (the artist then gets its next-best listed background, or no hero), as the runbook (task 4.2) says; the proposal records the rights question as a reading of the text, not legal advice.
- [fanart.tv changes its image host or its file naming] → only `assets.fanart.tv` is fetched; a change makes every new fetch a skipped artist (WARN) and leaves existing heroes served; the first run's logs show it.
- [A job run is long (about 45 min) and a pod is evicted] → every step is idempotent and the next run continues; no partial hero is ever referenced.
- [Every artist reads fanart.tv's host once at the first run] → 1,823 requests in about 45 minutes, sequential; the catalog documents rate limiting as rare and answers 429 with `Retry-After`, which counts as `Unavailable` and stops the run after 3 failures.
- [Storage growth] → four images per artist, about 0.3 GB for 1,823 artists; a replaced hero's images are deleted.
- [A new artist waits up to a day for its hero] → accepted; the sheet shows no hero until then, as it does for an artist without a background.
- [The sheet is full-width on a desktop window, so a 1920 px image can be blurry above 1920 px] → accepted; the original is 1920 px at most.
- [A narrow original gives two identical images (1000 px under the 1280 and 1920 names)] → accepted; fanart.tv backgrounds are 1920x1080 and the hero needs a fixed, always-four shape more than it needs to save two small files.

## Migration Plan

1. specification: proto and specs merge, Release (`vX.Y.Z`), BSR generation.
2. cloud-provisioning, Pulumi only: merge (dev `pulumi up` runs automatically and is unverifiable, dev being stopped); the owner runs the production `pulumi up` (service account, IAM SQL user, bucket binding). The CronJob does not exist yet.
3. backend: merge (the column and the grant migrations apply to production, which needs step 2's IAM SQL user; the API keeps returning no hero for everyone), release; the job image is built by the same release.
4. cloud-provisioning, CronJob: merge the CronJob, its service account manifest and the overlays; the prod overlay pins the image step 3 released and ArgoCD syncs it.
5. Production read-only check: wait for the first 19:30 JST run (or start one Job from the CronJob), then count artists with `hero_fanart_image_id`, list a sample of objects with `Cache-Control` and `Content-Type`, and read the job's log for skips.
6. frontend: merge and release only after step 5 shows the heroes are filled (the sheet reads `artist_hero` and has no fallback, so releasing earlier would drop the heroes fans see today).
7. Rollback: the frontend change reverts alone; the job can be suspended (`spec.suspend: true`); the column and the objects are harmless to leave.
