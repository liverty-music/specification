# Tasks

Each code task lands its tests, one for each scenario it names, annotated `@spec`.

## 1. backend: follow merged MBIDs (one release)

- [x] 1.1 Implement Artist.UpdateMergedMBID with the lock and the check UpdateMBID uses (design decision 3). Verify all scenarios of `components/entity/artist/update-merged-mbid` against the test database, "Registered at the same time" with two concurrent transactions.
- [x] 1.2 Extend Artist.ListRefreshDue (design decision 2). Verify all scenarios of `components/entity/artist/list-refresh-due` against the test database.
- [x] 1.3 Resolve merged MBIDs in Artist.Create (design decision 5). Verify against the test database the scenarios of `components/entity/artist/create` under "Create registers under the MBID a merge left" and "Create stores a new artist as it was given".
- [x] 1.4 Follow the merge in ArtistUseCase.Refresh (design decisions 1 and 4). Verify with the behaviors mocked the scenarios of `components/usecase/artist/refresh` "MBID merged", "MBID not merged", "Write before it fails", "Survivor already registered", "Consecutive failures", "Unverified artist in the slot" and "Ambiguous artist with a merged MBID".
- [x] 1.5 Extend Artist.ListSimilar (design decision 6). Verify the scenarios of `components/entity/artist/list-similar` under "ListSimilar finds a list stored before a merge" against the test database.
- [x] 1.6 Add the story tests for `stories/discover-artists` "Followed artist merged in the catalog" and "Merged artist among similar artists" to the existing story test of discover-artists, with the real usecase and the test database.
- [x] 1.7 Verify the scenarios of `components/usecase/artist/refresh` that depend on which artists are due, "Run picks today's slot", "Every artist within 30 days", "Merged artist outside the day's slot", "Failed artist" and "Failed artist with a merged MBID", with the real usecase, the real Artist.ListRefreshDue and the test database.
- [x] 1.8 Merge and release. After the next daily run, or a run of `artist-refresh` started once by hand, verify read-only in production that artist `019e7cca-1ad4-7245-9034-29b294dbe14b` has the mbid `3f6ee55e-d523-4dd8-a027-7a6af9909ae1` with its images kept, that no Verified artist has a merged mbid, and that the job logged no ERROR.
- [x] 1.9 Annotate the backend test of the tie between equally long lists with `@spec components/entity/artist/list-similar "Equally long lists under merged MBIDs"` (review finding on specification#1715: the rule had no scenario).

## 2. specification: the Purposes

- [x] 2.1 Edit the main specs' Purposes. `entity/artist`: mbid follows a merge in the catalog. `entity/artist/list-refresh-due`: also the artists whose MBID was merged. `usecase/artist/refresh`: the step UpdateMergedMBID in the text and the diagram. Verify with the check CI runs, `openspec validate --specs --no-interactive`.
- [x] 2.2 Restate the two requirements the merge made wrong: `entity/artist/list-similar` (which list is used) and `usecase/artist/choose-namesake` (which artist is returned). No behavior changes; verify with `check-scenario-coverage.py`.
