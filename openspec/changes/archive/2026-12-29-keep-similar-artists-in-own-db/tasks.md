# Tasks

Each code task lands its tests, one for each scenario it names, annotated `@spec`.

## 1. backend: the import job (release 1)

- [x] 1.1 Migration: `app.artist_similar_mbids` and `app.listening_dump_state` (design decision 1, also in `schema.sql`, with comments), and the role `listenbrainz_import` with the grants its code uses. Verify that `atlas migrate diff` reports no difference and that the database privilege test passes with the new process.
- [x] 1.2 Implement Artist.RankSimilar as a pure function (design decision 3). Verify all scenarios of `components/entity/artist/rank-similar`.
- [x] 1.3 Implement Artist.GetPublishedListeningDump and Artist.ReadListeningDump over the dump site (design decision 2), keeping no listener id beyond the run. Verify all scenarios of `get-published-listening-dump` and `read-listening-dump` against a local HTTP server and a small archive, and that the connection is closed once the all-time artist statistics end.
- [x] 1.4 Implement Artist.GetAppliedListeningDump and Artist.ReplaceSimilar (design decision 4). Verify all scenarios of `get-applied-listening-dump` and `replace-similar` against the test database.
- [x] 1.5 Implement ArtistUseCase.ImportSimilar, `cmd/job/listenbrainz-import` and its wiring, and add the image to `deploy.yml`. Verify all scenarios of `components/usecase/artist/import-similar` with the behaviors mocked.
- [x] 1.6 Run the job locally on the newest real dump, against the local database. Verify that the counts are within 5% of design "Context", that ELLEGARDEN's list has the HIATUS before Linkin Park, and that a second run reads no dump. Record the run time and the peak memory in the pull request.
- [x] 1.7 Merge and release. Verify read-only in production that the migration is applied, both tables are empty and the role exists. Tell cloud-provisioning the release tag and the peak memory of 1.6.

## 2. cloud-provisioning: the CronJob

- [x] 2.1 Pulumi: add `listenbrainz-import` to `BACKEND_JOBS` and to the alert's workloads, and to the connection budget in `postgres.ts`; extend the unit test of the database roles. Verify with `pulumi preview` that only the job's identity is created and the alert updated. Merge.
- [x] 2.2 **Owner:** run the production `pulumi up` for 2.1.
- [x] 2.3 Add `k8s/namespaces/backend/base/cronjob/listenbrainz-import/` (schedule `0 17 * * *`, `concurrencyPolicy: Forbid`, `backoffLimit: 0`, memory request from the peak of 1.6 plus 25%), the prod overlay pinned to the release of 1.7, a coherent dev overlay, and the image in `bump-prod-pin.yml`. Verify that `kustomize build` renders both overlays. Merge and see ArgoCD sync it.
- [x] 2.4 Start the job once by hand in production. Verify that it succeeds, that `app.listening_dump_state` names the newest dump and about 130,000 lists exist, and that the database's CPU and memory return to their usual level. Start it again and see it read no dump. Record the run time, the job's peak memory and the table's size in the pull request.

## 3. backend: read the own lists (release 2, after 2.4)

- [x] 3.1 Implement Artist.ListSimilar on the stored lists and the copy of the catalog (design decision 5), with the grants for the processes that call it. Verify all scenarios of `components/entity/artist/list-similar` against the test database.
- [x] 3.2 Change ArtistUseCase.ListSimilar: no reuse of an earlier answer, no matching by name. Verify all scenarios of `components/usecase/artist/list-similar`.
- [x] 3.3 Remove `internal/infrastructure/music/listenbrainz` (the Labs client), `Artist.ListByKnownNames` and, in a migration, the index `idx_artists_known_names`. Let the test of "New artist with aliases" (`components/entity/artist/create`) read the stored names instead. Verify that a search for `labs.api.listenbrainz.org` finds nothing in the repository.
- [x] 3.4 Merge and release. Verify in production, for 5 offered artists and for `tuki.`, whose list at Labs is empty, that `ListSimilar` returns artists; that a second call soon after returns those registered by the first; and that the slowest of 5 calls sent at once takes less than 1 second. Record the latencies from the `fan-api` logs in the pull request.
- [x] 3.5 Verify in production, as a guest at 390x844 with Playwright, that Discovery shows similar artists after a tap and after a reload with 5 followed artists ("Listening service down" of `stories/discover-artists` follows from 3.3: nothing asks the service).
- [x] 3.6 From the verification: the story test of "Artist first found among similar artists" calls the same usecase twice, so a reused answer fails it (`discover_artists_story_test.go`); the test of "Reader during the replacement" reads through `Artist.ListSimilar`; the comment in `artist_mbid_uc.go` no longer says an Unverified artist comes from the listening service. Merge; no release, because only tests and comments change.

## 4. frontend: the privacy policy (after 3.4)

- [x] 4.1 Remove the ListenBrainz line from the privacy policy in ja and en, set its last-updated date to the release date, and adapt `legal-document.fixture.spec.ts`. Verify in Playwright on a local build that both languages render without the line. Merge and release.
- [x] 4.2 Delta of `components/infrastructure/fan/web/global/legal-document`: drop `artist-metadata` from the recipients the Privacy Policy identifies, because the only one was the listening service. Verify that `openspec validate keep-similar-artists-in-own-db --strict` passes.
- [x] 4.3 A guest who follows artists and has finished onboarding gets their similar artists when Discovery opens anew: load the guest follows before the field, in the start-up prefetch and wherever else only onboarding loads them. Verify with a test that fails without the fix, annotated `@spec stories/discover-artists "Listening service down"` and `@spec components/infrastructure/fan/web/route/discovery "User has followed artists (Step 1-b)"`. Merge, release and check in production.
- [x] 4.4 From the verification: annotate the test where ListSimilar returns no artist and the field is filled from ListTop with `@spec stories/discover-artists "Artist few people listen to"`. Merge; no release, because only a test changes.

## 5. specification: the Purposes

- [x] 5.1 Edit the main specs' Purposes. `entity/artist`: the relation in the diagram, similar artists from the listening service's published statistics, and `known_names` without the similar-artist case. `entity/artist/list-similar` and `usecase/artist/list-similar`: the stored lists (the usecase now names 4 behaviors, so its diagram goes). `stories/discover-artists`: frames for the daily schedule and ArtistUseCase.ImportSimilar. Verify that `openspec validate --all --strict` passes and that a search for `ListByKnownNames` in `openspec/specs` finds only the spec the archive removes.
- [x] 5.2 Delta of `components/entity/artist`: "A new artist starts without images" calls listening_mbid the listening MBID the artist is created with, not the one the listening service returns (wrong for an artist found by ArtistUseCase.Search since the search moved to the music catalog). Verify that `openspec validate keep-similar-artists-in-own-db --strict` passes.
- [x] 5.3 From the verification: the comments of `ArtistService` no longer say ListSimilar asks a listening service, or that Search reads external sources. Verify that `buf lint` passes.
