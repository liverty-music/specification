Each code task lands its tests, marked with the scenarios it names.

## 1. cloud-provisioning: the alert

- [x] 1.1 Add the alert policy "Venue Places To Check" and the runbook `docs/runbooks/venue-places-to-check.md` (design decision 7). Verify with a unit test of its filter, label and channels, and with `pulumi preview` that only this policy is created. Merge.
- [ ] 1.2 **Owner:** run the production `pulumi up` for 1.1.

## 2. backend: look a lost place up again and report doubtful places

- [ ] 2.1 Add `VenueRepository.ReplacePlace` (design decision 3) and drop the nil case of `SetCoordinates`. Verify with one repository test per scenario of `components/entity/venue/replace-place` and `components/entity/venue/set-coordinates`.
- [ ] 2.2 Let `entity.SelectVenuePlace` tell whether the picked place has the listed name. Verify with one entity test per scenario of `components/entity/venue/select-place` "Tell whether the picked place has the listed name".
- [ ] 2.3 In `RefreshCoordinates`, look a lost place up again, replace or remove it, and report it (design decisions 1, 2, 4, 6 and 7). Verify with one usecase test per scenario of `components/usecase/venue/refresh-coordinates`, the log entries included; "Place found again under a new place id" fails without the change and passes with it (quote both in the PR).
- [ ] 2.4 In `CreateFromDiscovered`, report the doubtful places of a batch (design decision 7). Verify with one usecase test per scenario of "Admins are told of places that may be wrong", and that a repeated workflow step reports a Venue only when it stored it.
- [ ] 2.5 Wire the searcher into the job and add the migration with the grants of design decision 5. Verify that `internal/testutil/dbprivilege` passes, and that it still refuses the job a change of a Venue's name.
- [ ] 2.6 After 1.2, merge and release. Read-only in production, verify that the migration is applied and that the CronJob `venue-coordinates-refresh` uses the released image.

## 3. backend: check in production

- [ ] 3.1 Start the CronJob once by hand (`kubectl create job --from=cronjob/...`). Verify that it succeeds without a refused statement, that Venue `019e3939-151b-7bcd-962a-e1e4b4ed9071` holds `ChIJR08ZXwDhVDUR08-4S6zh5jA` with coordinates, and that the alert "Venue Places To Check" opened within 10 minutes with that venue's listed name. Ask the owner whether the Slack message arrived. Start the job a second time and see no 404 in its log and no new alert.

## 4. specification: Purposes of the changed specs

- [ ] 4.1 In the main specs, to be committed with the archive, give the Purpose of `components/usecase/venue/refresh-coordinates` the new behavior and the diagram of design decision 9, and take the removal of coordinates out of the Purpose of `components/entity/venue/set-coordinates`. Verify that the spec checks of the commit hook pass on the archive commit.
