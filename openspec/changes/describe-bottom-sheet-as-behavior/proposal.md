## Why

`global/bottom-sheet` describes a custom element, its DOM and its CSS, and holds requirements that belong to
the concert sheet and the filter sheet. Two neighbour requirements describe behaviour that does not exist.
The rewrite also found three bugs against the requirements.

## What Changes

- The sheet's requirements are rewritten as what a fan sees and can do.
- The Follow requirements move to `global/concert-sheet`, the filter requirements to `global/artist-filter-bar`.
- Removed: the 100 px touch drag of the concert sheet and the filter sheet starting with every followed artist
  chosen; neither exists.
- Fixed: a sheet that must be answered could be closed by a long swipe, taps on the page were lost while a sheet
  slid away, and a sheet that must be answered did not slide out when its screen closed it.

## Capabilities

### Modified Capabilities

- `components/infrastructure/fan/web/global/bottom-sheet`
- `components/infrastructure/fan/web/global/concert-sheet`
- `components/infrastructure/fan/web/global/artist-filter-bar`

## Impact

`frontend`: the three fixes in `components/bottom-sheet`, and test annotations.
