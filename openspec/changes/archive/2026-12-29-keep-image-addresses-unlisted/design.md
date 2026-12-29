## Context

`cdn.liverty-music.app` is a Google Cloud external Application Load Balancer. Its URL map decides which bucket answers a path:

| Path | Answered by today |
|---|---|
| `/cdn/*` | the image bucket (`liverty-music-prod`) |
| `/assets/*` | the asset store of `keep-every-release-loadable` (merged in cloud-provisioning, prod `pulumi up` pending) |
| every other path, and every other `Host` header | the image bucket, as the default |

A request for `/` through the default is a request for the bucket itself, and Cloud Storage answers that with the list of its objects. The load balancer reads the bucket as a Google-managed service account with `roles/storage.objectViewer`, which includes `storage.objects.list`.

**Measured on 2026-12-29, without signing in.** `/` answered 200 with 1,000 object names and a marker for the next page. So did `/?prefix=cdn/`, `/?list-type=2`, `/?versions` and a request with `Host: other.example`. `/cdn/`, `/cdn/?prefix=cdn/` and `//` answered 404.

**Who read it.** The load balancer's log, kept for 30 days, holds 326 answers of 200 to a request for `/`, from 182 addresses, the measurements above included. None asked for a second page.

**What was exposed.** All 8,568 objects were ArtistHero copies (`cdn/artists/...`, 2,142 artists). There was no SeriesImage. Uploaded originals are in a separate bucket that no load balancer serves.

**What would be exposed next.** `SeriesImageProcessingUseCase` writes the variants to `cdn/{organizer id}/{series image id}/` as soon as an upload is processed. It does not look at the publish state or the visibility of the Series, so the cover of a DRAFT or an UNLISTED Series would appear in the list.

## Goals / Non-Goals

**Goals:**

- No path, query parameter or `Host` header returns a list of a bucket.
- Images under `/cdn/` and files under `/assets/` answer as before, and a missing file under either is still a 404.

**Non-Goals:**

- Hiding an image from someone who has its address. The address works without signing in, before and after this change.

## Decisions

### D1: The URL map sends only named paths to a bucket

`/cdn/*` and `/assets/*` keep their buckets. Both defaults, the one of the host and the one for any other `Host` header, stop naming a bucket. A path rule always passes a non-empty object name to Cloud Storage, so no request can ask for the bucket itself. A prefix added to a bucket later is not served until a rule names it.

The alternatives:

| Option | Why not |
|---|---|
| Give the load balancer a role without `storage.objects.list` | Google documents one role for this account: "you must only select the Storage Object Viewer role (roles/storage.objectViewer)" ([Set up Cloud CDN with a backend bucket](https://docs.cloud.google.com/cdn/docs/setting-up-cdn-with-bucket)). It would also stop only the list: every path would still reach the image bucket |
| Block only `/` | Every other path would still reach the bucket by default, so a prefix that is not meant to be public would be served as soon as something writes it |

A comment in `object-storage.ts` says that `list` is what makes a missing file a 404 instead of a 403. That is wrong: `chrome-for-testing-public`, a public bucket that grants anonymous callers `storage.objects.get` and not `storage.objects.list`, answered a missing object with 404 (measured on 2026-12-29 over the XML API). The asset store keeps its role, and the comment is corrected.

### D2: Every other request is redirected to the fan app

A URL map needs a default: a backend service, a backend bucket or a redirect. The default becomes a 302 to the fan app of the same environment (`https://liverty-music.app/`, in dev `https://dev.liverty-music.app/`), without the query string. It is 302 and not 301, so that browsers do not keep it when a rule for a new path is added.

| Option | Why not |
|---|---|
| Answer 404 with the URL map's fault injection (abort 100% of requests) | The API accepts it, but the feature exists "to test the resiliency of clients to backend service failure", and the default would still name the image bucket behind it: if the abort did not apply, the list would be back |
| Answer 404 from a backend of its own | One more bucket or service to keep, only to say "nothing here" |

**Checked against the real API.** `gcloud compute url-maps validate`, which changes nothing, ran seven routing tests against the proposed URL map: `/`, `/?prefix=cdn/`, `/?list-type=2`, `/none`, `/cdn` and `Host: other.example` redirect with 302, and an image under `/cdn/` reaches the image bucket. It answered `testPassed: true`. For today's URL map the six redirect tests fail.

### D3: The requirement gets a delivery spec of its own

How a hostname answers a request is not a rule an entity answers by itself, so it does not belong to the SeriesImage spec. It is written from the fan's side, next to `fan/web/global/page-delivery`, which holds the same kind of rule for the app's own files. It covers every image of the hostname, because one URL map serves them all; the reason for it is the SeriesImage of a Series that is not public.

The requirement states what must hold, that no answer names an image, and leaves out the redirect. A 404 from the hostname would protect the images just as well, so the redirect is the choice of D2 and not a promise.

The test reads the declared URL map in both environments: no default names a bucket, every path rule names a directory, and `/cdn/*` goes to the image bucket. The pathMatcher's default answers the root and every path without a rule, and the top-level default answers another `Host` header.

### D4: No preview, no approval before archive

Only `fan-web` and `fan-api` have a preview. The change is one resource updated in place, and reverting the commit restores it.

## Risks / Trade-offs

- [Something requests an image outside `/cdn/`] → None does: every object key starts with `cdn/`, and the backend builds every address from its key.
- [Whoever already read the list keeps it] → It named only public artist images; nothing has to be moved or renamed.

## Migration Plan

1. Merge the cloud-provisioning pull request. Merging changes nothing in prod.
2. The owner runs the prod `pulumi up`. The one of `keep-every-release-loadable` (task 1.3) is still pending, and one run from `main` applies both.
3. Check production as task 1.3 says. To go back, revert the commit and run `pulumi up` again.

## Findings

- **Tests of task 1.1** (liverty-music/cloud-provisioning#994). Without the fix: `Tests  4 failed | 7 passed (11)`, the failures being the root and paths without a rule, and another `Host` header, each in prod and dev. With it: `Tests  11 passed (11)`.
- **Prod preview.** `object-storage-url-map` is updated in place: both `defaultService` entries are removed and `defaultUrlRedirect` takes their place. Dev shows no change, because its load balancer does not exist while dev is stopped.
- **Production, 2026-12-29.** Update 355 of the prod stack applied cloud-provisioning 07ec88cd (created 5, updated 7, deleted none). It ended at 05:58:51Z; about a minute later the load balancer still answered with the list, and at 06:01:04Z it had redirected every request for a minute.
  - 302 to `https://liverty-music.app/`, without a list: `/`, alone and with six different queries, `/none`, `/cdn`, `/assets`, `//`, and any path with `Host: other.example`.
  - 404, without a list: `/cdn/` and `/assets/`, also with `prefix` or `list-type`, `/cdn/none.webp` and `/assets/none.js`.
  - 200 as `image/webp`: 20 of 20 existing images, still with `Cache-Control: public, max-age=86400` and `Access-Control-Allow-Origin: *`.
