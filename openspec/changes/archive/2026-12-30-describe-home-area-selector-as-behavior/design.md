## Context

See proposal.md, "Why".

## Goals / Non-Goals

**Goals:** each requirement says what a fan sees; the implementation choices worth keeping are recorded here.

**Non-Goals:** any change a fan can see. The `home-area-selector` wording in route/discovery "The Concerts view's area is chosen in the filter sheet and kept on the device": a later change of the series takes route/discovery.

## Decisions

### One selection component, no persistence inside

`home-area-selector` is one component, placed in `home-area-sheet` (Settings, the Concerts view) and in `home-area-prompt`. It takes `currentCode` and `onHomeSelected(code)` with ISO 3166-2 codes and neither calls the server nor writes storage: each screen decides what a choice saves. While a choice is being saved, another tap is ignored, and a rejected save keeps the choices for another try.

The guest home is kept on the device under `guest.home`. The account's home is saved with `UserService.SetHome` and shown from `userStore.currentHome`.

### The sheet

The sheet is the shared bottom sheet (`<dialog popover="manual">`), drawn in the top layer without z-index. Its opening, closing, backdrop, Escape and reduced motion are the bottom sheet's requirements, so the home area spec does not repeat them.

### Translation keys

All words of the choices are under `homeAreaSelector.*`: `title`, `description`, `quickSelect`, `selectByRegion`, `selectPrefecture`, `backToRegions` (the back control's visible text is its only accessible name, WCAG 2.5.3), `regions.*`, `prefectures.*`, `cities.*`.

### Release

- **Preview:** none. Nothing a fan sees changes.
- **Approval before archive:** not needed.
- **Analytics:** no event.

## Risks / Trade-offs

- [Scenarios about the sheet's backdrop and animation are dropped] → the bottom sheet spec requires them of every sheet.
