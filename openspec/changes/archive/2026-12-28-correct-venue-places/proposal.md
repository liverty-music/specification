## Why

Concert discovery gives a new Venue the place a map search picks for its listed venue name, and the search also accepts a street, a whole city or a shop. All 946 stored places were read on 2026-12-28: 42 are wrong, so their concerts are shown at a wrong location, or as nearby to the wrong fans. A corrected place would not last either, because the next discovery searches again and can write the wrong place back.

## What Changes

- The place search leaves out what is no hall: areas (a country, region, city or district), roads, crossings, and stations and stops.
- Discovery looks for a stored Venue by its listed venue name first, and searches the map catalog only when there is none with a place. A correction therefore stays, and fewer searches are made.
- A stored Venue without a place takes only a place with its listed venue name. A place that was removed as wrong does not come back; the concert is staged for an admin instead.
- A Venue can have other listed venue names: the names of Venues that were merged into it. Discovery finds it under each of them.
- The 42 wrong places, and 5 places that are the right site but the wrong entry of it, are corrected once: 15 Venues get the right place, 24 lose their place, 7 are merged into the Venue that already holds the right place, and 1 Event moves to the Venue it takes place at.
- Nothing changes on a screen, and no analytics event is needed: fans do nothing new.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `components/entity/venue` (Purpose): the attribute "other listed venue names"
- `components/entity/venue/search-place`: leaves out places that are no hall
- `components/entity/venue/get-by-listed-name`: also finds a Venue by one of its other listed venue names
- `components/entity/venue/create`: returns the Venue that has the name among its other listed venue names
- `components/usecase/concert/create-from-discovered` (Purpose): finds the Venue by name before searching for a place, and takes for a stored Venue only a place with its listed name
- `components/usecase/concert-candidate/approve` (Purpose): finds the Venue in the same order

`select-place`, `backfill-place-id`, `get-by-place-id` and `replace-place` stay as they are. `components/usecase/venue/refresh-coordinates` also stays: it uses `search-place` and so never again gives a lost place's Venue a street or a city.

## Impact

- backend: the Google place search, the Venue repository, concert creation from a discovery, approval of a ConcertCandidate, one schema migration, and one data migration. **Both migrations apply to the production database when their pull request is merged.**
- cloud-provisioning: the runbook `venue-places-to-check.md`. No `pulumi up`.
- No change in proto or frontend.
