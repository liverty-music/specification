## 1. frontend: concert sheet and Welcome's demo timetable

- [x] 1.1 Remove the full-screen presentation and the container transform of the concert sheet, which v1.206.0 and v1.206.1 carried, with their stories, tests and strings (design D1); verify that the sheet, the concert card and the global styles have no difference from v1.205.0, and that the sheet's unit tests, stories and E2E tests of v1.205.0 pass
- [x] 1.2 Annotate the Welcome route's tests of the demo data (Tokyo home, no past concert, the 5-artist minimum, the 30-concert stop, unresolved performers) and of a card tap opening the concert sheet with route/welcome "The Welcome demo timetable shows live concerts of curated artists", adding the tests that do not exist yet; verify each annotated test fails when its behaviour is removed

## 2. frontend: bell, tab and hype motion

- [x] 2.1 Swing the bell and pop the badge when the unread count rises (design D4); verify with unit tests of the count comparison and a story (reduced-motion tag) covering page-header "The bell swings when a notification arrives" (all scenarios)
- [x] 2.2 Add outlined and filled icons for the four tabs and the hop on a fan's tap only (design D5); verify with a story (reduced-motion tag) covering bottom-nav-bar "The selected tab's icon hops and fills" (all scenarios)
- [x] 2.3 Flash the artist's colour when a hype level rises, not on a revert (design D6); verify with unit tests and a story (reduced-motion tag) covering route/my-artists "Raising a hype level flashes the artist's colour" (all scenarios)

## 3. frontend: copy

- [x] 3.1 Replace the empty-state texts in `src/locales/ja/translation.json` and `src/locales/en/translation.json` with i18n "Empty screens speak in the friend voice"; verify with the `storybook-ja` stories of the four empty states (320 px viewport, no text cut off) covering "Empty My Artists in Japanese" and "Empty notifications in English", and update the test of celebration-overlay "Follows but no concert yet" so it reads the empty state's new title

## 4. frontend: release

- [x] 4.1 Cut a pre-release of frontend to the preview hostname once sections 1 to 3 are merged (cloud-provisioning `docs/runbooks/prod-image-tag-pinning.md`, "Preview and promotion"); verify the preview serves the release's commit
- [x] 4.1.1 Keep Tickets and Timetable in place when their tab opens (found in the owner's first check, design D3), merge it and cut a new pre-release
- [x] 4.1.2 Merge the return to the bottom sheet (1.1) and cut a new pre-release; verify the preview serves it
- [x] 4.2 (owner) On an Android phone, check on `https://preview.liverty-music.app`: opening and closing a concert from the Timetable (tap, swipe down, tap outside, back), moving between the tabs without the screen jumping, the bell on a new notification, the tab hop, the hype burst and the empty screens; approve or list what to fix (approved on v1.206.2, 2026-12-21)
- [x] 4.3 Promote the approved pre-release to production and check in production (read-only) that the release's image is running
