Each code task lands its tests, marked with the scenarios it names.

## 1. backend: find a Venue under every spelling of its name

- [x] 1.1 Replace CJK radicals in `NormalizeVenueName` and `tourTitleKey` (design decision 3). Verify with one unit test per scenario of `components/entity/venue` "CJK radicals in a listed venue name" and of "CJK radical in one title" in `components/entity/series`, and with a test that no key of the table is left in a normalized name.
- [x] 1.2 Let `GetByListedName` find a Venue by "Same listed venue" (design decision 1). Verify with one repository test per scenario of `components/entity/venue/get-by-listed-name`; "Another letter case matches" fails without the change and passes with it (quote both in the pull request).
- [x] 1.3 Run `Create` under the lock of the admin area (design decision 2). Verify with one repository test per scenario of `components/entity/venue/create` "Create is get-or-create"; "Concurrent create under two spellings" runs the two Creates at once against PostgreSQL.
- [x] 1.4 Merge and release. Read-only in production, verify that the server and the workflow worker run the released image and that the next `search-concerts` runs end with SUCCESS.

## 2. backend: merge the eight pairs

- [x] 2.1 After 1.4, read the sixteen Venues, their Events and the names with a radical again (read-only; delete the `db-proxy` Pod afterwards), update the table of design decision 4 where they changed, and write the data migration. Verify with a migration test that covers: a pair with two place ids, a pair without a place, a pair with a shared concert whose start time only one Event knows, a pair skipped because a place id changed, a radical replaced in each table, a RejectedConcert left as it is, a ConcertCandidate deleted because a later one has its new name, and a backup that holds every changed or deleted row and no coordinates. The test also asserts that no two Venues of one admin area share a `ListedVenueKey`, over their own and other listed names.
- [x] 2.2 Merge: **this rewrites the production data at once.** The owner agreed to it with this plan. Read-only, verify that the eight merged Venues are gone, that their Events are at the Venues that stay, that the two Events of 2026-12-02 in Cologne are one with the start time 21:00, that no name of a Venue, Event or ConcertCandidate holds a radical, and list every row that was skipped.

## 3. cloud-provisioning: the runbook

- [ ] 3.1 In `docs/runbooks/venue-places-to-check.md`, say that a Venue is found by "Same listed venue", and that "Merge two Venues" also applies to one hall stored under two names, with or without a place, with the migration of 2.1 as the example. Verify that every query in it runs read-only against production.

## 4. specification: Purposes of the changed specs

- [ ] 4.1 In the main specs, to be committed with the archive, correct the Purposes of `components/entity/venue/get-by-listed-name` and `components/entity/venue/create`. Verify that the spec checks of the commit hook pass on the archive commit.
