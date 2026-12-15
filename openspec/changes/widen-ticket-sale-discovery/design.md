## Context

See proposal.md for why. The current state this design builds on:

- Discovery runs from the CronJob `cmd/job/sales-phase-discovery` at 21:00 Japan time, one followed artist at a time (`TicketSaleDiscoveryUseCase.DiscoverForArtist`). It searches a series only when a fan tracks it, it has no sale that is not yet over, and it was not searched in the last 10 days.
- The Gemini searcher (`internal/infrastructure/gcp/gemini/ticket_sale_searcher.go`) asks for sales "whose application period has not started" and drops a sale whose start is before now. Its response schema already restricts `series_id` to an `enum` of the given series ids.
- `ticket_sale_events` holds the events of an Organizer's sale only. The entity rule "An Organizer's sale names events, a discovered sale none" came from `remodel-ticket-sales` (2026-10): there `events` meant "what the sale sells from TicketStock".
- `TicketJourney.Upsert` and `UpsertIfReplaceable` publish `TicketJourney.StatusChanged` on NATS. Only the analytics consumer reads it today. `follow_search_consumer.go` is the pattern for running a search from an event (`SearchNewConcertsOnFirstFollow`).
- Production on 2026-12-15 (read-only query): 5 discovered sales, all lotteries, 4 with a result date; 10 searches since 2026-11-01. One of the 5 sales, 「FC「Ringo Jam」全会員先行 [宮城・神奈川公演]」, is for only some dates of its tour.
- An earlier design linked sales to events (`2026-06-07-add-sales-phase-timeline`: the candidate events were passed by index and Gemini returned indices). `2026-06-26-simplify-sales-phase-model` removed it for two reasons: a sale whose events could not be resolved was dropped, so fans missed it; and sales were matched across runs by overlapping events, so a different reading created duplicate announcements. Neither reason holds in this design (Decisions 3 and 4).

## Goals / Non-Goals

**Goals:**
- Find a sale that is already open when the search runs.
- Search a series as soon as a fan starts tracking one of its events.
- Record which events of its Series a discovered sale is for, without ever dropping a sale for it.
- Measure the event linking on real pages before building it, and let the owner decide.

**Non-Goals:**
- Any screen or notification that reads the new data (the timetable markers, the 「アクション待ち」 tab, asking fans with a matching hype level, the result-day question). They come in the following changes.
- Searching a series again while it has a sale that is not yet over (a second round announced while the first is open is still found only after the first closes).
- Keeping Lost fans in the discovery audience (planned with the notifications change).

## Decisions

### 1. Open sales: change the search window, and pick the announcement wording from the stored sale

The searcher prompt asks for sales whose application period has not ended, and the filter drops a sale whose end is not after now instead of one whose start is not after now. The scan of due reminders already skips a stage whose anchor is before the find time, so a sale found open gets no late `APPLY_OPEN` reminder; no change there.

The announcement must not say 「12/18 12:00スタート!!」 for a sale that opened hours ago. The Notification entity re-renders a message from the current records whenever the fan sees it, so the choice of wording must not depend on the time of rendering, or an announcement read after the opening would change its text. The rule uses the stored sale: start time before find time means it was found open. Alternative considered: decide at render time from "now" — rejected for the reason above.

### 2. Search on tracking: a consumer of `TicketJourney.StatusChanged` that calls DiscoverForArtist

DiscoverOnTracking reads the journey's event with `Concert.ListByIDs` and calls `DiscoverForArtist` for each performer, with the trigger `tracking`. Reusing DiscoverForArtist keeps one set of qualification rules (tracked, no pending sale, 10-day interval, no Organizer) instead of a second per-series path. The consumer follows `follow_search_consumer.go`: a durable subscription in the event consumer process, an error returned for redelivery, the same trace as the journey change.

- It runs for every change whose new status is Tracking, including a change of `set_by` alone, because the event carries no previous status. A repeat is cheap: the series is then within its 10-day interval and nothing is searched.
- Two fans starting to track the same never-searched series at the same moment can run two searches before either records the search. Both store through `UpsertDiscovered`, whose unique convergence index (`uq_ticket_sales_discovered_convergence`) keeps one sale, and only the inserting run announces it. The cost is one extra search; no lock is added.
- The daily job and a tracking run for the same artist can overlap in the same way, with the same result.
- A failed search (spend cap, Unavailable) is redelivered up to the consumer's delivery limit; the daily run picks the series up afterwards because nothing was recorded.

Alternative considered: a per-series method that searches only the tracked series. Rejected: it would duplicate the qualification rules, and DiscoverForArtist already sends one request per artist however many series qualify.

### 3. Events of a discovered sale: pass the event ids, constrain them in the response schema, name none when unread

Each qualifying series is given with its upcoming events of the artist: event id, date, listed venue name and admin area. The response schema adds `event_ids` per sale with an `enum` of all given event ids, the same mechanism `series_id` uses today. The prompt asks for the events the pages say the sale is for, and for an empty list when they do not say. The searcher keeps only ids given with the sale's own series; when none remain, the sale names no event.

- **Ids instead of indices.** The owner asked for UUIDs so the logged answer names events without the request beside it. The concern that a model could mistype a 36-character id does not apply: with the `enum` in the response schema, constrained decoding can only produce a listed id. The 2026-06 design used indices because it had no such constraint.
- **No event when unread, meaning every event.** The 2026-06 design dropped a sale whose events were not resolved, and fans missed it. Here a sale is never dropped for its events: a discovered sale that names no event is for every event of its Series (entity rule "The events a sale is for"). It over-covers, which may show a marker on a date it does not cover but never hides a sale.
- **Why not store every event as the fallback.** The first draft of this plan stored every given event and made "at least one event" an invariant. The Gemini and CI reviews of the plan showed that two existing operations break that invariant for discovered events: `Concert.Delete` removes an event's links and keeps discovered sales, so a sale can be left with none; and `Concert.Merge` moves links to an event of another Series. Reading "no event" as "every event" makes both harmless (a sale left with none is valid), also covers an event added to the Series later, and needs no data migration for the 5 stored sales. Only `Merge` changes: it drops a discovered sale's link to the source instead of moving it to another Series' event.

### 4. The events are set when the sale is created and kept afterwards; no review queue

The owner suggested an admin review, like ConcertCandidate, for a sale whose events differ between searches. Checking the premise first: a stored sale is almost never discovered again. A series with a sale that is not yet over is not searched, and a closed sale is not returned, so the same sale comes back only when its stored end time was wrong and it is still open (for example after a corrected end time). A review queue would add an entity, three admin RPCs, a usecase and an admin route for a case that the current rules make rare. `UpsertDiscovered` keeps the events of the first reading, as it keeps the find time, and identity stays series, method and start date, so a different reading can neither duplicate the sale nor re-announce it (the second reason the 2026-06 design was removed). Rules: one ("set on creation") against the review queue's states, roles and screens. If production shows otherwise, the usage report's count of unread events and the logs will show it, and a review can be added then.

### 5. Accuracy gate before the linking is built

The linking is built only after its accuracy is measured and the owner decides. The backend session implements the searcher change on its branch and adds an evaluation test next to `grounding_variants_integration_test.go`: build tag `integration`, enabled by an environment variable, calling the real Gemini API with the production searcher, model and thinking level, and the API key from Pulumi ESC `liverty-music/dev` (`pulumiConfig.geminiSearchApiKey`).

- **Fixture:** series from production (read-only, through the cloud-provisioning Cloud SQL runbook) whose official pages currently announce a sale that has not closed, with their upcoming events. It must include at least three sales for only some dates of a tour. The correct events of each sale are labelled by reading its official page; the fixture records the page URL and the date it was read. Pages change, so the fixture is valid on the day it is run.
- **Measurement:** each series is searched 3 times. Per sale: exact match with the labelled events; events wrongly included; events missed; names no event (unread); answers that differ between the 3 runs. Also reported: sales returned and kept, and how many were found open (for Decision 1).
- **Report:** a page with the table per sale and the totals, sent to the owner. The owner decides to adopt or not. A reference bar for the decision: no wrong city among partial-coverage sales, and exact matches for most of them.
- **If not adopted:** the event-linking requirements and tasks are removed from this change with `/opsx:update`, and Decisions 1 and 2 ship alone.

### 6. No data migration; the proto rule is relaxed

The 5 stored discovered sales name no event, which the new rule reads as being for every event of their Series. The `ticket_sales` and `ticket_sale_events` comments in `schema.sql` change to cover both kinds. The `local_end_time` check against the start of every event stays an Organizer's sale rule.

`TicketSale.event_ids` in the entity proto has `repeated.min_items = 1`, which a discovered sale naming no event breaks. The 5 stored sales already break it today, whether or not the event linking is adopted, so the relaxation fixes an existing defect and stays in the change either way. The rule moves server-side: the entity requires at least one event only on an Organizer's sale, and the organizer `Create` request keeps `min_items = 1`. Dropping a validation rule changes no wire format.

`Concert.Merge` refuses a merge into another Series that would drop a discovered sale's only event, as it already refuses one that would leave a Series with sales and no events: otherwise the one-date sale would become a sale for the whole tour.

### 7. Analytics

No screen or fan action is added or changed. The existing backend event `ticket_sale.search.completed` (emitted by the backend from `DiscoverForArtist`) gains a `trigger` property, `daily` or `tracking`, to measure how many searches tracking adds and what they find. The catalog row in `docs/analytics/event-catalog.md` is updated before the code that sends it. The LLM generation report of the searcher gains the count of kept sales whose events were not read, to watch how often a sale names no event in production.

### 8. Preview and approval

- **Preview:** none. The change is backend only and changes no screen; `fan-api` gains no behaviour a browser has to show. It releases straight to production.
- **Approval before archive:** not needed beyond the gate. The change alters no screen, rewrites no stored data, and the owner already decides on the event linking at the gate (Decision 5).

## Risks / Trade-offs

- [More Gemini searches, so more cost] → The 10-day interval per series still bounds the searches; the `trigger` property shows the added share. The spend cap on the API key stays in force.
- [A sale found open may have few days left] → The announcement states the close time, so the fan sees how much time remains.
- [Over-coverage when the pages do not say] → A marker may appear on a date the sale does not cover; the fan opens the official page from the sheet. The unread count in the usage report measures how often.
- [`TicketSale.ListByEvent` now returns a discovered sale that names the event] → Found in the backend implementation: checkout (`openFirstComeSale`), lottery entry (`ValidateLotteryEntrySale`) and the Organizer's overlap check read that list, and the public `TicketSaleUseCase.ListByEvent` returned it to fans. Mitigation: the first three refuse or ignore a discovered sale (a discovered sale sells no TicketStock), and `TicketSaleUseCase.ListByEvent` returns Organizers' sales only (delta spec `list-by-event`). The screens change that needs discovered sales per event decides between `TicketSale.ListByEvent` and the "is for" rule.
- [Constrained decoding with many enum values] → A series has at most a few dozen events per artist; the evaluation runs on real series and shows any failure before adoption.
- [Redelivery of a failing tracking run] → Bounded by the consumer's delivery limit; the daily run covers the series afterwards.

## Migration Plan

1. specification: the analytics catalog row.
2. backend: the evaluation and the owner's decision, then the implementation, one PR.
3. Release the backend; the read-only production check confirms the consumer's subscription and the next 21:00 signal with `trigger`.

Rollback: revert the backend release. Discovered sales stored with events in the meantime keep their `ticket_sale_events` rows. Before merging, the backend session checks that the previous release reads such a sale without failing (its entity check, `ListByEvent`), so a rollback is safe; if it does not, the rollback also deletes those rows.

Checked on 2026-12-15 by reading the code of the release before this change: `TicketSale.SetWindow` validates only a sale with an Organizer, which it guards with `authoredEvents`; `Get`, `ListByEvent` and `listTicketSales` do not call `Validate`. So the previous release reads a discovered sale that names events without failing, and a rollback needs no row deleted. The rows stay and are ignored until the release returns.

The new consumer behavior needs its durable `discover-ticket-sales-on-tracking` in cloud-provisioning before the backend release (task 3.9): the consumer fails to start without a declared durable, which is also why that merge goes first.

## Accuracy gate result (2026-12-15)

The backend session ran the evaluation of Decision 5 on 2026-12-15 (gemini-4-hydrogen, thinking low, 3 runs per series). Report page: https://claude.ai/artifact/D9PzmxcXDm6nQaJ1yhvsLs. Fixture: `internal/infrastructure/gcp/gemini/testdata/ticket_sale_events_fixture.json` in backend (9 series, 18 sales, 7 for only some events), on branch `worktree-widen-ticket-sale-discovery`, not merged.

- 54 answers (18 sales x 3 runs); the sale was found in 36. Of those 36: 27 exact, 8 named every event where the pages name none (same meaning as naming none), 1 left out one of three events, 0 named a wrong event.
- Sales for only some events: 12 answers, 11 exact, 1 short by one event, 0 wrong. The reference bar is met on this sample, which is small: 3 of the 7 such sales were found in 1 of 3 runs, and 1 in none.
- 3 sales for events not yet in the database (Vaundy) named no event in all 3 runs.
- 18 of 54 answers did not return the sale at all (SEKAI NO OWARI's added shows, BIGMAMA's FC presale, 3 of 4 Remioromen e+ sales in 2 of 3 runs). The change was not compared with the previous searcher on recall.
- Gemini almost never returns an empty `event_ids`; when the pages name no event it lists every event of the series. If adopted, the searcher should treat "every event of the series" as "no event", so no row per event is stored.
- Labels were read by subagents through a page-summarising fetch tool; events were matched by date and venue. A failed call was retried up to 3 times in the evaluation (the first run lost 14 of 27 calls to network errors and was discarded).

