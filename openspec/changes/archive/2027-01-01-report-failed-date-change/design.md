## Context

See proposal.md for the motivation. `TimetableRoute` (`src/routes/timetable/timetable-route.ts`) has two ways to read concerts. `loadData()` clears `loadError` when it starts, whichever of the two it then takes:

- **The cold load** in `loadData()`. It runs when `ConcertStore.peekDateGroups()` has no rendered timetable for the current home area and date. That is the case on the first visit, for a newly picked date, and after a follow, unfollow or hype change, which drops the rendered timetable. When it fails, it sets `loadError` only if no concert is on screen.
- **The background refresh** in `refreshInBackground()`. It runs when a rendered timetable exists, and when the installed app returns to the foreground. When it fails, it logs the failure and changes nothing. When it succeeds, it replaces the concerts but leaves `loadError` as it is.

`<page-error if.bind="loadError">` shares the grid cell with the concerts and is painted over them.

## Goals / Non-Goals

**Goals:**

- The concerts on screen always belong to the date that the filter and the address name, once a read has ended.

**Non-Goals:**

- What is shown while the concerts of the picked date are being read. The previous concerts stay until the answer arrives, as today, and the list then keeps the fan's place.
- Returning to the previous date by itself after a failure.

## Decisions

### D1. A failed cold load always shows the error and removes the concerts

The condition "only if no concert is on screen" goes: a failed cold load empties `dateGroups` and sets `loadError`. A failed background refresh keeps the concerts. The rule follows from which of the two paths ran, so no new state is needed: a cold load runs exactly when what is on screen was not built for the current date, home area and follows.

Alternatives considered:

- **Empty the list when the load starts.** The loading skeletons would show at once. But after a successful load the list would open at another place than today, because `timetable-grid` keeps the fan's place only while it holds concerts. That changes the case that works.
- **Go back to the previous date and say so in a snackbar.** The fan would have to open the filter and pick the date again to retry, and the address would change twice.
- **Remember which date the concerts on screen belong to and compare.** It gives the same result with one more field to keep in step.

### D2. A successful background refresh clears the error

`refreshInBackground()` sets `loadError` to null where it assigns the concerts. It also sets `timetableLoaded`, which a failed cold load leaves false: the celebration and the end of onboarding wait for it, and would otherwise run only on the next visit.

## Risks / Trade-offs

- [A fan without a connection who picks another date loses the list on screen] → Picking the previous date again shows it at once: the store still holds it, because a failed load does not replace it, and `loadData()` has cleared the error, so this works offline too.

## Preview and approval

- **Preview:** none. This is a bug fix, and it shows an error screen that exists.
- **Approval before archive:** not needed. The fix is small, stores nothing and can be taken back with the previous release.
