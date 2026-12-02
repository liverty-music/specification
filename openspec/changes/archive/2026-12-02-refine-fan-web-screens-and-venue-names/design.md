## Context

See proposal.md for the problems. The evidence was measured on prod (v1.180.0, headless Chromium, 390x844 and 360x740) and is kept in the exploration notes (`~/.cache/fan-ui-explore/index.html`). The figures used below:

- Nav: the first sample after a tab switch had the selected tab's corner radius at 0 px with its background already drawn; it reached 20 px about 270 ms later and settled about 520 ms after that first sample. Cause: `bottom-nav-tab.css` transitions `color` and `border-radius` but not the background, which `bottom-nav-bar.css` draws at once.
- Discovery heights at 360x740: header 60, search bar 56, genre row 52, progress row 56 while onboarding; the bubble area is 440 px, 59 percent of the screen.
- Row fade: `content-arrive-rows` delays row *n* by `(min(n, 8) - 1) * 50 ms` and each fade takes 250 ms, so a list takes up to 600 ms; the tab switch before it already takes about 200 ms.
- The tickets template repeats, per ticket, a seat row, the fan's name, phone number, "指定なし", the resale notice, resale buttons and an order link; the event's title is the only name on the screen (`group.event.title`). `group.event.performers` carries the artists and the virtual ticket already reads it.
- `listedVenueName` of the Miyagi venue is "宮城 宮城 セキスイハイムスーパーアリーナ" because the source page (the artist's tour page) prints "宮城　　宮城 セキスイハイムスーパーアリーナ": an area label, then a venue name that itself begins with 宮城. Two of 266 events in the prod response of one guest's timetable carry it (the same venue, two dates). The normalization (`entity.NormalizeVenueName`) strips "〈prefecture〉・" only.

## Goals / Non-Goals

**Goals:**
- Each screen above reads as the owner decided; every changed behavior has a requirement and a test.
- One change, but each section is independent, so a section can land (and be reverted) alone.

**Non-Goals:**
- The hero image (a separate change), Settings, any new RPC or proto field.
- Self-hosting images, a new Discovery information design beyond the one row, a redesign of the virtual ticket itself.

## Decisions

### 1. Bottom nav: a pill behind the icon, no radius motion

The selected tab draws an indicator element behind its icon, 56 px wide and 32 px high with the full corner radius (Material 3 `md.comp.nav-bar.item.vertical.active-indicator`, width 56 and height 32), in the brand accent at the app's selected state-layer opacity. It appears with opacity and horizontal scale on the effects spring, never by animating `border-radius`; the tab itself keeps no radius. The 2 px accent bar on the tab's top edge and the tab-wide background are removed. The moment the tab becomes selected (the end of the navigation) and the label weight change are unchanged.

Alternative: keep the morph and only transition the background (fixes the square flash, keeps a tab-wide shape that Material 3 does not have). Rejected: the owner asked for the Material 3 form.

### 2. Concert sheet: heading, details, push line

- `concert-sheet.html` puts `event.title` in the heading (headline-small) and the artist row under it: the artist's name (title-medium) with the follow action beside it, as the follow action is placed today.
- The date, time and venue rows use the shared `concert-details` component, extended with an optional add-to-calendar link and a Maps link, which the first-party concert page and the tickets screen use too. The existing test ids (`add-to-calendar`, `event-zone`) are kept.
- `pushLine` returns null for no status and for Tracking with push on; Tracking with push off returns a new key whose text is 「通知がオフだよ」 (EN "Notifications are off") with the push offer. The keys `none` and `trackingOn` are deleted from both locales. The button's wording is unchanged. The text is a draft in the fan voice (short, friendly); the owner may reword it during implementation.

### 3. Month-jump capsule: translucent, blurred only if it is free

A translucent surface (`color-mix` of the surface color at about 40 percent), a 1 px light edge, a shallow shadow. `backdrop-filter: blur() saturate()` is added only if the scroll measurement below stays within 5 percent; otherwise the capsule keeps the translucent surface without it. The measurement is a Playwright scroll of the timetable on the reference profile (4x CPU, the same one `meet-timetable-render-budget` uses), taking the median frame time over the same scroll with the capsule shown and with it hidden, three runs each. The icon's contrast over the brightest glow is checked in the story. Latest browsers only are supported (the project's stated baseline), so there is no fallback for browsers without `backdrop-filter`.

Measured on 2026-12-01 (production build, 390x844, 225 dates, 4x CPU, three fresh runs each, rAF frame intervals over a 60-step wheel scroll): median 33.3 ms with the capsule hidden and 33.3 ms shown without blur; with `backdrop-filter: blur(12px) saturate(1.4)` the medians were 33.4, 33.4 and 50.0 ms and the mean rose by about 25 percent. The capsule ships without the blur. Its surface is 55 percent, not 40: the capsule floats over the bottom edge of the cards, where the artist's name is white, and at 40 percent the icon over that name was 2.52:1 (the MonthJump story checks it).

@spec-manual components/infrastructure/fan/web/route/timetable "Scrolling stays as cheap" -- measured with a Playwright scroll on the 4x CPU reference profile, numbers recorded in the pull request

### 4. Discovery: one row, a trailing slot, chips on focus

- The reset control moves from the genre row into the search bar's trailing slot; the slot shows Clear while the query is not empty and Reset otherwise (one control at a time, as in the Material 3 search bar, which swaps its trailing icons by state). Reset gets a small badge (Material 3 small badge) while `genre.activeTag` is set. Enter and the 2000 ms debounce are untouched; the bar has no submit button today and gets none.
- The chips open when focus is within a group that contains the search bar and the chips, the query is empty, and close when focus leaves the group or the query is not empty. Using focus-within, not the input's own focus, lets Tab and a touch move from the input to a chip without closing the chips first. Choosing a chip calls `blur()` on the input, closes the chips and loads the genre, as it does now.
- The chips open directly under the search bar, drawn over the progress row and the top of the bubble area (positioned, no layout), so nothing moves and the bubble field is never resized or rebuilt (a resize re-seeds its physics). The progress row stays in the flow, directly under the search bar; it is covered while the chips are open and is visible again when they close.
- Why a focus-opened chip row at all: the genre chips are the owner's chosen trade. There is no usage data (the product has two users) to say whether chips or search is the main way in; if chips prove the main way in, the reverse form (chips as the resting row, search expanding from an icon) is the alternative.

### 5. Lists: cap the row stagger at four steps

`utilities.css` changes `min(sibling-index(), 8)` to `min(sibling-index(), 4)`: the last delayed row starts at 150 ms and ends at 400 ms. Every list that uses `content-arrive-rows` follows (My Artists, Tickets, the concert page), which is the point of putting the limit in "UI Primitives". The owner may revert to 8 after seeing it; that is the one constant.

### 6. Tickets: the information moves to where it is needed

| Information | Shown on |
|---|---|
| artist name, event title | the event's block (new), the entry-code dialog (new), the virtual ticket (already) |
| date, times, venue, map link, calendar link | the event's block, through `concert-details` (the sheet uses it too) |
| seat type, state, admit time | each ticket's row |
| eligible person's name and phone number, resale-prohibition notice, no-seat statement | the virtual ticket (front: seat and no seat; back: name, phone, notices) only |
| resale (list, withdraw, "only when sold out" note), order link | the virtual ticket's dialog |
| entry QR code button | the event's block, above the rows |

The event title and artist come from `group.event`: the title as today, the artist from `group.event.performers` joined as the virtual ticket joins them. A row is one button named by its seat type and state (its accessible name keeps the ticket's position and the event's title, as `tickets.virtual.open` does); the visible text has no "チケット N". The entry-code dialog gets the artist and the title next to the head count.

### 7. Venue names: normalize at the source of truth, then correct what is stored

`NormalizeVenueName` gains the rule of the delta spec: after the existing prefecture-dot rule, when the name begins with a prefecture name (with or without 都/道/府/県), a space and the same prefecture name, the first pair is dropped. It is written against the 47 names the file already lists, so "福岡 UNITEDLAB" and "大阪城ホール" are untouched. Go's regexp has no back-reference, so the rule is a small function over the list, not one pattern.

The stored names are corrected by one Atlas migration, because `ListedVenueKey` (the dedup key) is computed from the normalized name and a rediscovery of the same show would otherwise key differently from the stored row. The migration covers `events.listed_venue_name`, `events.other_listed_venue_names` (a dedup input: "Listed under a name" counts it, and a merge or a listed-name update copies a replaced listed name into it, so it can hold the doubled text too; each element is rewritten in place, keeping the order, and an element that becomes equal to another element or to the event's own corrected listed name is dropped), `venues.listed_venue_name`, `venues.name` (a discovered Venue's name is the name its source listed, so an unresolved venue carries the doubled text in it, and the English display prefers it) and the pending `concert_candidates.listed_venue_name`, with a Postgres regular expression with a back-reference over the same 47 names, `WHERE`-guarded to the matching rows only, and, for the two columns with a unique index on the name (`venues.listed_venue_name` with the admin area, `concert_candidates.listed_venue_name` with the artist and date), skipping a row whose corrected name already exists. `venues.name` and `events.listed_venue_name` have no such index and are always corrected. A skipped row is left as it is: both rows stay, which changes no display, because the Japanese sheet reads `events.listed_venue_name` and the English sheet reads `venues.name`, both corrected, while the two columns that can collide are shown on no screen. A read-only count on prod before writing the migration records how many rows match and which would collide (the sanctioned `db-proxy` path); the pull request lists the colliding rows and the check after the migration expects exactly those to remain. Every other column that holds a venue name was checked and is left alone: `rejected_concerts_log.listed_venue_name` records what was scraped before a concert was rejected and stays as scraped, `draft_events.listed_venue_name` is typed by an Organizer and no source page prints it, and `concert_candidates.resolved_venue_name` is the map catalog's name, not a listed one.

Alternatives: strip the doubled word when displaying (the frontend would hold a venue-name rule that the backend's dedup does not share); change the extraction prompt (the same page printed other names without the label, so the model's copy is the variable part, and the prompt has no test that could pin it).

### 8. Tests

Each added or modified scenario has a test annotated `@spec <capability> "<scenario>"`, in a story where the scenario is a rendered state (nav pill, the sheet's heading order and push line, month-jump capsule, Discovery bar, tickets rows and dialog, the entry-code dialog), in a unit spec where it is a function (the row-fade limit as a computed value, push line, normalization), and in `scripts/` or the production check where it needs a real browser measurement (frame time). The scenarios of modified requirements that already hold, and have no annotation yet (Discovery's "Default Artists view display", "Genre filtering" and the progress-row scenarios, the sheet's "Order of the sheet"), are annotated on the existing tests that cover them, or get one, because the archive gate asks for every scenario of a modified requirement.

## Risks / Trade-offs

- [Seven surfaces in one change] → Sections are independent and ordered by risk; each lands in its own pull request, and the backend migration is its own section so it can be reviewed apart.
- [The backend migration runs on prod when it merges (`backend-migrations` tracks `main`)] → Guarded `WHERE`, collision-skipping, idempotent; the prod read-only count comes first, and the migration's result is checked by the same count afterwards.
- [Focus-opened chips on touch: focus moves between the input and a chip differently in each browser] → Focus-within, and a Storybook interaction test; the owner checks it on an Android phone (the project has no iOS device).
- [Removing the list's resale buttons moves end-to-end tests that click `tickets-withdraw` and `tickets-list-for-resale` in the list] → Those tests open the virtual ticket's dialog first; the dialog already has those buttons.
- [The push line's new words, and the row-fade limit, are taste calls] → Both are single values and are listed for the owner in the report.
- [A blurred capsule may cost frames on a long timetable] → Measured before it is kept (decision 3).

## Migration Plan

1. frontend sections land and release in any order; each is visible only on its screen.
2. backend: merge the normalization and the migration together (one pull request); Atlas applies the migration on merge. Rollback of the data change is not needed (the old text carried no information); the code change reverts by revert.
3. After the frontend releases are live, run the production checks in tasks.

## Open Questions

None that change the specs or the task list. The push line's wording and the stagger cap are recorded for the owner to adjust while implementing.

## Scenarios removed after release

The Discovery genre chips this change built (#1182) were removed with the genre filter by `restore-discovery-without-lastfm` (frontend v1.184.0, 2026-12-02) after Last.fm stopped serving genre charts; that change's deltas remove these scenarios. Their stories ran in CI on frontend #1182 before the removal, and the owner checked the search bar on Android on 2026-12-02.

@spec-manual components/infrastructure/fan/web/route/discovery "Genre filtering" -- verified by the discovery-search-bar stories of frontend #1182 (CI, all four Storybook projects); the feature was removed by restore-discovery-without-lastfm
@spec-manual components/infrastructure/fan/web/route/discovery "Genre deselection reverts to regional results" -- verified by discovery-route.spec.ts in frontend #1182; removed by restore-discovery-without-lastfm
@spec-manual components/infrastructure/fan/web/route/discovery "Reset clears active genre filter" -- verified by the ResetClearsGenre story and discovery-route.spec.ts in frontend #1182; removed by restore-discovery-without-lastfm
@spec-manual components/infrastructure/fan/web/route/discovery "Reset control stays visible while chips scroll" -- verified by the ChipsScroll story in frontend #1182; removed by restore-discovery-without-lastfm
@spec-manual components/infrastructure/fan/web/route/discovery "A genre is active" -- verified by the GenreActive story in frontend #1182; removed by restore-discovery-without-lastfm
@spec-manual components/infrastructure/fan/web/route/discovery "Focus opens the chips" -- verified by the FocusOpensChips story in frontend #1182; removed by restore-discovery-without-lastfm
@spec-manual components/infrastructure/fan/web/route/discovery "Moving to a chip keeps the chips open" -- verified by the MovingToAChip story in frontend #1182; removed by restore-discovery-without-lastfm
@spec-manual components/infrastructure/fan/web/route/discovery "Choosing a chip" -- verified by the ChoosingAChip story in frontend #1182; removed by restore-discovery-without-lastfm
