## Why

Eight halls are stored as two Venues each, because a source listed the hall under a second name or spelling. Its concerts are then split: a fan sees one hall as two, and one concert (Kevin Atwater, 2026-12-02) is shown twice. All pairs of near or like-named Venues in production were read on 2026-12-28 and 2026-12-29 and judged from public sources; new pairs keep appearing because a stored Venue is found only by the exact spelling of its name.

## What Changes

- A stored Venue is found by the same rule by which every other comparison matches two listed venue names: whitespace, middle dots and Latin letter case do not matter. "Blue Shell" finds the Venue listed as "BLUE SHELL".
- A CJK radical in a listed venue name becomes the ideograph it looks like. Text copied from a PDF or from some web pages holds "⺠" (a radical) where the word has "民"; the two look alike and are different characters. Tour titles are compared by the same rule.
- The eight pairs are merged once. The Venue with more Events stays, and the name of the other one becomes one of its other listed venue names, so that a later discovery finds it under both.
- The names already stored with a CJK radical are corrected once.
- Nothing changes on a screen, and no analytics event is needed: fans do nothing new.

A hall listed under a wholly new name still gets a new Venue when the map search picks another entry for it. That needs a person's judgment and is merged with the same procedure.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `components/entity/venue`: CJK radicals in a listed venue name; the stored lookup follows "Same listed venue"
- `components/entity/venue/get-by-listed-name` (Purpose): finds a Venue by "Same listed venue" instead of the exact name
- `components/entity/venue/create` (Purpose): returns the Venue GetByListedName finds, also when two Creates run at once
- `components/entity/series`: CJK radicals in "Same tour title"

`components/usecase/concert/create-from-discovered` and `components/usecase/concert-candidate/approve` stay as they are: they already find the Venue through Venue.GetByListedName and Venue.Create, whose promise changes.

## Impact

- backend: name normalization, tour title comparison, the Venue repository, and one data migration. **The migration rewrites production data when its pull request is merged.**
- cloud-provisioning: the runbook `venue-places-to-check.md`. No `pulumi up`.
- No change in proto or frontend.
