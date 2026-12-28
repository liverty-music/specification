Each code task lands its tests, marked with the scenarios it names.

## 1. backend: look a lost place up again

- [ ] 1.1 Add `VenueRepository.ReplacePlace` (design decision 3) and drop the nil case of `SetCoordinates`. Verify with one repository test per scenario of `components/entity/venue/replace-place` and `components/entity/venue/set-coordinates`.
- [ ] 1.2 In `RefreshCoordinates`, look a lost place up again and replace or remove it (design decisions 1, 2, 4 and 6). Verify with one usecase test per scenario of `components/usecase/venue/refresh-coordinates`, the log entries included; "Place found again under a new place id" fails without the change and passes with it (quote both in the PR).
- [ ] 1.3 Wire the searcher into the job and add the migration with the grants of design decision 5. Verify that `internal/testutil/dbprivilege` passes, and that it still refuses the job a change of a Venue's name.
- [ ] 1.4 Merge and release. Read-only in production, verify that the migration is applied and that the CronJob `venue-coordinates-refresh` uses the released image.
- [ ] 1.5 Start the CronJob once by hand (`kubectl create job --from=cronjob/...`). Verify that it succeeds without a refused statement and that Venue `019e3939-151b-7bcd-962a-e1e4b4ed9071` holds `ChIJR08ZXwDhVDUR08-4S6zh5jA` with coordinates. Start it a second time and see no 404 in its log.

## 2. specification: Purposes of the changed specs

- [ ] 2.1 In the main specs, to be committed with the archive, give the Purpose of `components/usecase/venue/refresh-coordinates` the new behavior and the diagram of design decision 8, and take the removal of coordinates out of the Purpose of `components/entity/venue/set-coordinates`. Verify that the spec checks of the commit hook pass on the archive commit.
