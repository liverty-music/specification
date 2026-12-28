## Why

Google Maps sometimes stops recognizing a place id, for example when a venue was renamed. The daily refresh of the Venues' coordinates then removes the coordinates and keeps the place id, so the Venue never gets a location again and the job asks for the same dead place id every day. In production this has happened to one Venue, 大和工業アリーナ姫路(姫路市立中央体育館), since at least 2026-12-20. It has no coordinates, so its concerts are not shown as nearby to fans who live close to it in another prefecture.

## What Changes

- When the map catalog no longer has a Venue's place, the daily run searches for the venue again by its listed venue name and admin area, picks a place by the same rule as concert discovery, and stores the new place id with its coordinates.
- When no place is found, or another Venue already holds the place found, the run removes the dead place id and the coordinates. The daily question stops, and a later discovery of a concert under the same listed venue name gives the Venue a place id again. A Venue an Organizer saved has no listed venue name, so discovery does not find it once its place is lost; that is already so while it keeps the dead place id.
- An admin gets a Slack message as soon as a Venue gets a place that may be the wrong one: a place picked although its name differs from the listed venue name, or a place removed without a replacement. This covers the daily run and also concert discovery, which picks places by the same rule and today says nothing about a doubtful one.
- Nothing changes on a screen, and no analytics event is needed.

## Capabilities

### New Capabilities

- `components/entity/venue/replace-place`: gives a Venue another place with its coordinates, or removes its place

### Modified Capabilities

- `components/usecase/venue/refresh-coordinates` (Purpose): looks a place up again when the catalog no longer has it, instead of keeping the dead place id
- `components/entity/venue/select-place`: also tells whether the picked place has the listed name
- `components/usecase/concert/create-from-discovered`: tells the admins of places that may be wrong
- `components/entity/venue/set-coordinates` (Purpose): only replaces coordinates; removing them together with the place is now `replace-place`

The Venue entity and the behaviors `search-place`, `get-place-coordinates`, `list-coordinates-due`, `clear-expired-coordinates` and `backfill-place-id` stay as they are: the usecases only use them.

## Impact

- backend: the Venue repository, `VenueUseCase.RefreshCoordinates`, the wiring of the job `venue-coordinates-refresh`, concert creation from a discovery, and one migration that grants the job's database role what the new code uses. One release.
- cloud-provisioning: one alert policy that posts to the existing Slack and Google Chat channels, and a runbook. The owner runs one production `pulumi up`.
- No change in proto or frontend.
