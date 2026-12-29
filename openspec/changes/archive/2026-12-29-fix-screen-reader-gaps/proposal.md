## Why

Screen reader users get two things wrong from the web apps today:

- Safari does not treat a list whose markers are removed as a list unless it is inside a navigation landmark ([MDN `list-style`, Accessibility](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/list-style#accessibility)). Every app removes the markers (the bullets and numbers) of lists, and 71 lists outside `<nav>` declare no role: fan 12, admin 7, organizer console 10, organizer guide 27, reception 1, reception guide 14.
- Some accessible names (what a screen reader reads for a control or a region) and labels are written into a template or a view-model in one language: on a Japanese screen the fan app's artist bubble field, Timetable lanes, Welcome language choice and two loading placeholders are read in English, and the Timetable filter sheet, the order screen and the My Artists edit bar are Japanese on an English screen.

The `describe-timetable-grid-as-behavior` change fixed the Timetable Grid's lists only.

## What Changes

- Every list in every app's HTML declares `role="list"` unless it is inside a navigation landmark, and a test fails when a new one does not.
- Fan app: every label, message, status and accessible name comes from the translation catalogs. This covers the artist bubble field, the Timetable filter sheet with its date facet, the order screen's status labels and load error, the My Artists edit bar, the Welcome language choice, the loading placeholder's default text and the `/about` page. The Timetable's lane lists lose their English name, which added nothing.
- The two start-up pages that show before an app has chosen a language (fan sign-in callback, organizer console) are Japanese, the language those pages declare.
- A test fails when a fan or organizer template writes a name or a text into the markup, other than the brand strings it lists.
- No new screen and no new fan action, so no analytics event.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `components/infrastructure/fan/web/global/app-shell`: every list of the fan app is read as a list.
- `components/infrastructure/organizer/web/global/organizer-shell`: every list of the organizer console and its guide is read as a list.
- `components/infrastructure/organizer/web/route/scanner`: every list of the reception app and its guide is read as a list.
- `components/infrastructure/admin/web/global/app-shell`: every list of the admin console is read as a list.
- `components/infrastructure/fan/web/global/i18n`: every text and accessible name of the fan app is in the language shown.
- `components/infrastructure/organizer/web/global/i18n`: the start-up indicator is in the language the page declares.

## Impact

- `frontend` only: templates under `src/`, `admin/`, `organizer/`, `reception/`, the entry documents `index.html` and `organizer.html`, `src/components/state-placeholder/`, `src/locales/{ja,en}/translation.json`, `src/routes/order/order-route.ts`, one new test under `scripts/`.
- No proto, backend, database or infrastructure change.
- Visible change: an English fan sees English on the Timetable filter sheet and the order screen.
