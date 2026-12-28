Each code task lands its tests, marked with the scenarios it names.

## 1. backend: find the Venue by name first

- [x] 1.1 Add `venues.other_listed_venue_names` (schema and migration; it applies to production on merge) and let `GetByListedName` and `Create` find a Venue by it (design decision 4). Verify with one repository test per scenario of `components/entity/venue/get-by-listed-name` and of `components/entity/venue/create` "Create is get-or-create", and that `internal/testutil/dbprivilege` passes.
- [x] 1.2 Let the Google place search drop areas, roads and stops, and name the Area in the query (design decisions 1 and 2). Verify with one test per scenario of `components/entity/venue/search-place` "Only places that can be a hall" and "Places in order of relevance" against recorded-shape responses with made-up names, and with a test of the query text for JP-07 and US-GA.
- [x] 1.3 In `CreateFromDiscovered`, find the Venue by name before the search, and take for a stored Venue only a place with its listed name (design decision 3). Verify with one usecase test per scenario of the requirements changed or added in `components/usecase/concert/create-from-discovered`; "Removed place does not come back" fails without the change and passes with it (quote both in the PR).
- [x] 1.4 Use the same order in `Approve`. Verify with one usecase test per scenario of `components/usecase/concert-candidate/approve` "The venue is found or created".
- [x] 1.5 Merge and release. Read-only in production, verify that the migration is applied, that the server and the workflow worker run the released image, and that the next daily discovery (18:00 Japan time) completes, with fewer place searches than Events in its log. Done 2026-12-28: AtlasMigration Ready at 20261228064749; v1.201.0 ran on the server and the worker (v1.202.0 since 09:41 UTC). The 18:00 run of that day started before the rollout and ended at 18:46 with all 6 `search-concerts` runs SUCCESS: 55 Events and 2 place searches in its log, of which 9 Events and both searches were on the new worker.

## 2. backend: correct the stored places

- [x] 2.1 After 1.5, read the rows of `corrections.md`, their Events and the pending ConcertCandidates again (read-only; delete the `db-proxy` Pod afterwards), update `corrections.md` where they changed, and write the data migration (design decisions 5 and 6). Verify with a migration test that covers: a place replaced, a place removed, Venues merged with and without a shared concert, the Event moved, the ConcertCandidate corrected, a row skipped because its place id changed, a row skipped because another Venue took the right place id, and a backup that holds every changed or deleted row and no coordinates. The test also asserts that no listed name belongs to two Venues of one admin area.
- [ ] 2.2 Merge: **this writes to the production database at once.** Then start the CronJob `venue-coordinates-refresh` once (`kubectl create job --from=cronjob/...`). Read-only, verify that the 15 Venues hold their right place ids with coordinates, the 24 have neither, the 7 Venues are gone and their Events are at the surviving ones, and list every row that was skipped.

## 3. cloud-provisioning: the runbook

- [ ] 3.1 In `docs/runbooks/venue-places-to-check.md`, describe that a corrected or removed place stays, and how to merge a Venue into the one that holds the right place, with the statements of 2.1 as the example; remove what says the opposite. Verify that every query in it runs read-only against production.

## 4. specification: Purposes of the changed specs

- [ ] 4.1 In the main specs, to be committed with the archive, add the attribute "other listed venue names" to the table of `components/entity/venue`, correct the Purposes of `components/entity/venue/get-by-listed-name` and `components/entity/venue/create`, and redraw the diagrams in the Purposes of `components/usecase/concert/create-from-discovered` and `components/usecase/concert-candidate/approve` after design decision 3. Verify that the spec checks of the commit hook pass on the archive commit.
