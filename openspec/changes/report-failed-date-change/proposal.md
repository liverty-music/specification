## Why

When a signed-in fan picks another date on the Timetable and its concerts cannot be read, the concerts of the previous date stay on screen. The date filter and the address already name the new date, and nothing says that the read failed. A fan who picks a past date to look up a concert sees the old list and concludes that the concert is not there (frontend#1456). A guest is not affected: the guest's list is read once for all dates, and another date only narrows it.

The living spec asks for this: "When a later load of the Timetable fails, the concerts already shown SHALL stay". That is right when the same concerts are read again, and wrong when the fan asked for others.

Reading the code showed a second fault in the same place. After a failed load, the installed app reads the concerts again when it returns to the foreground. When that succeeds, the error stays on top of the concerts.

## What Changes

- When the concerts of a newly picked date cannot be read, the Timetable shows its existing error, ライブの読み込みに失敗しました with a retry, and no concerts of the previous date. The date filter and the address keep the picked date.
- A failed reload of the concerts on screen (same date, home area and follows) still keeps them, with no error.
- A reload that succeeds removes the error.

No screen and no fan action is added, so no analytics event is needed.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `components/infrastructure/fan/web/route/timetable`: "A failed reload keeps the concerts on screen" now covers only a reload of the concerts on screen, and a new requirement covers a picked date whose concerts cannot be read.

## Impact

- frontend: `src/routes/timetable/timetable-route.ts` and its tests. It reaches production with a fan-web release.
- No change in backend, proto, cloud-provisioning or the database.
