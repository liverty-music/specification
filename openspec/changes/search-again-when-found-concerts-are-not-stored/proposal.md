## Why

A concert search works in two parts. The background search of `SearchNewConcerts` finds new concerts, and `CreateFromDiscovered` stores them later, in a run of its own. The find is recorded between the two, as soon as `CreateFromDiscovered` has been started. From then on the Artist is not searched for 14 days (the discovery window), because concerts are announced in batches and a repeated search would find the same ones.

When `CreateFromDiscovered` then fails, the Artist is still not searched for 14 days, and none of the concerts found is in the app. In production a run failed on 2026-11-20, and its Artist was not searched until 2026-12-04 (backend#929). Fans of the Artist saw nothing and were not told.

## What Changes

- The find is recorded when `CreateFromDiscovered` has stored the batch, together with the concerts. A batch that fails records no find.
- After a failed batch the Artist is searched again at its usual interval: in production 4 days after the last search, or 7 days for a quiet Artist (no find in the last 30 days). The search finds the same concerts again, because none of them was stored, and starts a new batch.
- A batch that an admin runs again after a failure records the find when it completes.

One repeated search costs about ¥2.3 (measured for 2026-12-12 to 2026-12-31), so an Artist whose batches keep failing costs at most about ¥17 a month. The admin is told about every failed batch, as today.

No screen and no fan action is added, so no analytics event is needed.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `components/usecase/concert/search-new-concerts` (also Purpose: the sequence diagram no longer calls ConcertSearch.MarkFound): the background search no longer records the find.
- `components/usecase/concert/create-from-discovered` (also Purpose: the sequence diagram calls ConcertSearch.MarkFound at the end): a batch that completes records it.
- `components/entity/concert-search` (Purpose): the meaning of the last find time becomes "when a batch of found concerts last completed: each of them was then stored or staged for review". Its requirements do not change.

The requirement of `components/entity/concert-search/mark-found` is unchanged: it sets the last find time to the current time, whoever calls it. Its Purpose takes the new meaning.

## Impact

- backend: `internal/usecase/concert_search_workflow.go`, `concert_discovery_workflow.go` and their tests. It reaches production with a backend release.
- database: one migration that changes the comment of the column `concert_searches.last_find_time`, and no data.
- No change in proto, frontend or cloud-provisioning.
