Every task that implements a spec ships one test for each of its added or changed scenarios, marked `@spec`. Tests marked with a removed scenario are deleted or moved.

## 1. specification: proto

- [x] 1.1 Add, with comments that follow the specs: `Event.in_catalog`; `EventDraft.discovered_event_id` in the organizer SeriesService; `rpc.organizer.concert.v1.ConcertService.ListByPlace`; `ListMergeTargets` and `Merge` in the admin ConcertService; `RESOLUTION_PUBLISH_SEPARATELY` and `DuplicateConflict.separate_show_possible` in the admin ConcertCandidateService. Update the comments that describe claiming a slot and Delete's Unavailable. Verify that `buf breaking` reports nothing, merge, release, and confirm that the BSR generation finished.

## 2. backend: one Event row (entity/event, entity/event-draft)

- [x] 2.1 Migration 1 (design "Migration Plan" step 1), `schema.sql`, grants of `organizer-console-api`, and `btree_gist` in `scripts/atlas-dev.sh`. Verify with the grant integration test, the drift check, and the former backend's repository tests on the new schema.
- [x] 2.2 Entities Event and EventDraft with their rules (entity/event, entity/event-draft, entity/series, entity/concert). Verify one unit test per scenario.
- [x] 2.3 Concert.Merge as the only merge, SetEventVenueAndTimes, Create, Delete, FillEventStartTimes and both FindEvents (entity/concert/*). Verify the contract tests on both schemas, and the test that every foreign key to `events` is handled.
- [x] 2.4 Series CreateDraft, Update, PublishEvents, CancelEvents and GetAuthored on EventDrafts (entity/series/*); organizer reads and writes of TicketStocks, Scanners and publish state use the EventDraft's Series. Remove `publishDraft`, `takeNewSlot`, `checkSlot`, `ClaimSlotPlan` and `SlotHolder`. Verify that TicketStocks and TicketJourneys survive a publish: the test fails on the former code; quote both results in the pull request.

## 3. backend: use cases

- [x] 3.1 Series Create, Update and Publish, and ConcertUseCase.ListByPlace with its handler and authorization (usecase/series/*, usecase/concert/list-by-place, adapter/organizer/api/rpc/concert). Verify two Organizers naming one discovered Event at the same time: one succeeds.
- [x] 3.2 Discovery with the questions of design decision 5 (entity/discovered-series/filter-new-series, usecase/concert/search-new-concerts, usecase/concert/create-from-discovered). Verify the scenarios, and replay the 7 and 25 production pairs of design "Context" as test cases: none may be stored as a second Event except the real two-show days.
- [x] 3.3 Approve with three answers (usecase/concert-candidate/approve).
- [x] 3.4 ListMergeTargets and Merge with their handlers (usecase/concert/list-merge-targets, usecase/concert/merge, adapter/admin/api/rpc/concert).
- [x] 3.5 Organizer.RemoveSeries and the workflow `delete-organizer` (entity/organizer/remove-series, usecase/organizer/delete). Verify a purchase during the removal, a stop after each step, a second call, and a refusal that alerts nobody. The test of the purchase during the removal fails on the former code; quote both results.
- [x] 3.6 Run concurrently, without a deadlock and without a second Event: discovery, save, publish, merge, TicketStock changes, cancellation and removal.
- [x] 3.7 Update backend `AGENTS.md` and `docs` that describe drafts, slots and Organizer deletion. Merge, release, and verify read-only in production: migration 1 is applied, every backend image runs the release, `delete-organizer` is registered, and the next daily discovery ends without a failed batch.

## 4. frontend: consoles

- [x] 4.1 Concert editor: the question, the fixed venue and date, and a failed save (infrastructure/organizer/web/route/concert-editor), Japanese and English. Verify in a browser with Playwright: choose a venue with a discovered concert, confirm it, save, reopen.
- [x] 4.2 Event route: publish refusal and cancel text (infrastructure/organizer/web/route/event), and the publish refusal of the concert page (infrastructure/organizer/web/route/concert). Verify with screen tests and the Playwright flow publish.
- [x] 4.3 Admin console: three answers in the approval queue, Merge on Artist concerts, and a deletion still running on Organizers (infrastructure/admin/web/route/approval-queue, artist-concerts, organizers). Verify in a browser with Playwright: approve as another show, merge two concerts.
- [x] 4.4 Merge, release, and verify that production serves the release.

## 5. backend: the constraint

- [x] 5.1 Collect the duplicates in production again, read-only, and check each pair against the concert's official page. List each pair with its page and decision in the pull request; name no user.
- [x] 5.2 Migration 2 (design "Migration Plan" step 3). Verify on a copy of the production Events: the merges keep every TicketJourney, the constraint is added, and storing a second Event for one performance fails.
- [x] 5.3 Merge and verify read-only in production: migration 2 is applied, the constraint is valid, no two Events break it, the number of TicketJourneys is unchanged except for fans who tracked both, and the next daily discovery ends without a failed batch.
- [x] 5.4 Check the pairs of one Artist on one date at two Venues (design "Context", 25 pairs) against each concert's official page, past ones included where a page exists, and merge the confirmed ones with a further migration, choosing as the target the Event at the Venue the page names; when neither Venue is right, say so in the pull request instead. Keep real different shows, and keep and list what cannot be confirmed. List each pair with its page and decision in the pull request. Verify on a copy of the production Events, and read-only in production that no confirmed pair is left and the TicketJourneys are unchanged except for fans who tracked both.

## 6. backend: stories

- [x] 6.1 Story tests for publish-an-organizer-concert, review-concert-candidates, discover-new-concerts and retire-an-organizer, one per changed scenario, each through the RPC handlers against a real database.

## 7. backend: verify findings

- [x] 7.1 The identity rule counts both start times (entity/event, entity/concert/create, fill-event-start-times, both finds, usecase/concert/create-from-discovered; design "Verify findings"): a new migration replaces the exclusion constraint, and `Approve` compares both times, which also records a replaced start time beside an EventDraft; `Concert.Merge` gives the target no start time a third Event has. Verify on PostgreSQL that a second Event at either time is refused.
- [x] 7.2 A listing without a start time keeps a prepared Event private (usecase/concert/create-from-discovered). The test fails on the former code; quote both results in the pull request.
- [x] 7.3 Concert.Merge into an Event outside the catalog stores the listed name once; GetAuthored orders by the start time it returns.
- [x] 7.4 Tests: `@spec` for every scenario the coverage script lists (`python3 scripts/check-scenario-coverage.py keep-one-event-per-concert`; `@spec-manual` only where no test can run it), and remove the tags of removed scenarios; make "Purchase during the removal" act while RemoveSeries runs, and "Start time corrected", "Refunded order" and the two named-event scenarios assert their THEN.
- [x] 7.5 Merge, release, and verify read-only in production that the new constraint is valid and every backend image runs the release.

## 8. frontend: verify findings

- [x] 8.1 The concert editor drops untouched default times when the question first shows after a refused save too; its published-date text matches the added requirement.
- [x] 8.2 Admin console: each Artist concerts row names its performers; each artist group of Approved Concerts links to the Artist concerts screen; other rows' Merge is disabled while a merge is in flight.
- [x] 8.3 Tests: the two "Publish refused" tests show the event published by another member, and the story scenario "Deactivated Organizer is shown deactivated" is tagged.
- [x] 8.4 Merge, release, and verify that production serves the release.
- [x] 8.5 Admin console: each Artist concerts row and the Merge dialog show the start time of the row's Concert (route/artist-concerts, "The start time of the Concert to merge is shown"), and the screen also links back to Approved Concerts. Organizer console: the label of a disabled 別の公演です looks disabled. Merge, release, and verify that production serves the release.

## 9. specification: close out

- [x] 9.1 Update the Purpose of every spec marked (Purpose) in the proposal: attribute tables, diagrams and sequence diagrams.
- [x] 9.2 **Owner:** approve the archive after reading the page of what shipped.
