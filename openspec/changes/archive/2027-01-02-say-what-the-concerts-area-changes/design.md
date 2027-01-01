## Context

See proposal.md for the motivation. `HomeAreaSheet` (`src/components/home-area-sheet/`) is a bottom sheet around `home-area-selector`. Settings and `DiscoveryConcerts` open it. Each passes the area in use and what to do with the choice, but the sheet's template reads the title and the line from fixed translation keys, `homeAreaSelector.title` and `homeAreaSelector.description`. The Timetable's home-area prompt does not use the sheet and has its own line.

## Goals / Non-Goals

**Goals:**

- The screen that decides what a choice does also decides what the sheet says about it.

**Non-Goals:**

- The second step of the sheet, where a region's prefectures are offered: its title is the region's name and it says nothing about the home area.

## Decisions

### D1. Each screen passes the translation keys of the title and the line

`HomeAreaSheet` gets two bindable properties for the translation keys, next to `onHomeSelected`, and both screens set them. They have no default: a default would again give a new caller words about the home area.

Alternatives considered:

- **A flag such as "keeps the home area", with both texts in the sheet.** The sheet would have to know its callers.
- **A second sheet component for the Concerts view.** The two would differ in two strings.

The Concerts view's title is the existing `discoveryConcerts.area.choose`, which the area row of the filter sheet shows when no area is in use. The line is a new key beside it.

### D2. The sheet sets the space under its line

The selector's first section has no space above it, because elsewhere nothing precedes it. The line belongs to the sheet, so the sheet adds the space below it.

## Risks / Trade-offs

- [A fan without a home area, whom the Concerts view asks for an area, reads that the home area stays] → It is true: the choice sets no home area, and the Timetable asks for it.

## Preview and approval

- **Preview:** none. Two strings change, and the owner approved them on screenshots of the production sheet.
- **Approval before archive:** not needed. The owner approved the words and the release on 2027-01-02.
