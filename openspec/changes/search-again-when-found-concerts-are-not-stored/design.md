## Context

See proposal.md for the motivation. Two workflows take part, both run by the workflow worker:

- **`search-concerts`** (`RunSearch` in `internal/usecase/concert_search_workflow.go`). `handOn` starts `create-from-discovered`, then records the find in the step `hand-on` (`markSearchFound`), then records the end of the search.
- **`create-from-discovered`** (`RunCreateFromDiscovered` in `concert_discovery_workflow.go`). It looks the venues up, then stores the whole batch in one transaction step named `create`. A step that fails with Unavailable or DeadlineExceeded is tried again for up to 6 hours. Any other failure ends the run, and an admin is told.

`skipSearch` decides whether an Artist is searched. It skips a search completed within the freshness window, and an Artist with a find within the discovery window.

## Goals / Non-Goals

**Goals:**

- At the last find time, every concert of the batch is stored or staged for review.

**Non-Goals:**

- Fewer failed batches. The failure of 2026-11-20 was backend#926, which is fixed.
- Running a failed batch again automatically. Its temporary failures are already retried for 6 hours, and what remains needs an admin.

## Decisions

### D1. The `create` transaction records the find

`RunCreateFromDiscovered` calls `ConcertSearchRepository.MarkFound` at the end of its `create` transaction step, after the batch is stored. The repository's query joins the transaction of the step, so the concerts and the find commit together. No order of failures can leave one without the other. The write stays inside an existing step, so a run that started before the release can still be replayed.

`concertCreationUseCase` gets the `ConcertSearchRepository` as a new dependency. `markSearchFound` and its separate time limit are deleted.

A batch that finds every event already stored records the find too. The search took those concerts for new, so the next search would take them for new again and start the same batch: without the record the same paid search would repeat every 4 to 7 days instead of after the discovery window.

Alternatives considered:

- **Keep the record at the hand-on and take it back when the batch fails.** It needs the previous value, and a run that is cancelled or never resumed would not take it back.
- **Let `search-concerts` wait for the batch.** The batches of all Artists wait in one queue, so searches would stay open behind it, and the two workflows would be tied together for one timestamp.
- **Set the ConcertSearch to failed when the batch fails.** A failed search is never fresh, so the Artist would be searched on every daily run. A failure that is not temporary would then repeat a paid search every day instead of every 4 to 7 days.
- **Record the time of the search instead of the time of the batch.** The two are minutes apart. They differ by days only when an admin runs an old batch again, and then the next search comes at most 14 days after that run. Carrying the search time would need a second rule, that an older batch never moves the time back.

### D2. The removed step is taken out under a patch

A run of `search-concerts` that started before the release may have recorded the step `hand-on`, and a replay must take the same path. So the step stays for those runs, under `f.Patched(ctx, "find-recorded-with-the-batch")`, and new runs skip it. For a run on the old path the find is recorded twice, which changes nothing but the time. A later change deprecates and then removes the patch, as backend AGENTS.md "Durable workflows" describes.

## Risks / Trade-offs

- [A batch that always fails repeats a paid search] → At most every 4 days at about ¥2.3 a search, and the admin is told about each failure.
- [The change `limit-what-one-caller-can-cause` (specification#1842) limits how many searches a daily run starts] → The two fit together: that change orders the daily run by when a search is due, which it derives from the last find time, and an Artist whose batch failed is then due earlier. Neither change edits a requirement the other one edits.

## Migration Plan

One backend release. Its migration only changes a column comment, so it is applied on merge without an effect on the running version. Before a rollback, check that no run the newer version started is unfinished or waits for an admin (backend AGENTS.md "Durable workflows").

Artists whose last find was recorded at a hand-on whose batch failed keep that time. Task 2.1 looks for such Artists in production; if there are any, they are searched again at the latest 14 days after that find.

## Preview and approval

- **Preview:** none. The change has no screen, and a pre-release does not move the workflow worker.
- **Approval before archive:** not needed. The change moves one write, stores no new data and can be taken back with a release.

## Production check (task 2.1)

Backend v1.215.0 has run in production since 2027-01-02 03:50 JST.

- The daily run of 2027-01-02 searched two Artists. Both searches completed and found nothing new, so no batch ran and no find was recorded. What a stored batch records is still to be checked on the first day a search finds a new concert.
- No workflow was unfinished or waited for an admin.
- None of the `create-from-discovered` runs of the last 14 days failed; all 87 that are still recorded, since 2026-12-05, succeeded. No Artist is therefore known to wait for a find whose batch failed.
