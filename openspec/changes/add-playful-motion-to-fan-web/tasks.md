## 1. frontend: concert sheet container transform

- [x] 1.1 Add the `fullscreen` attribute to `<bottom-sheet>` and use it for the concert sheet with a top bar and close button, keeping drag-to-dismiss at 100 px, the URL handling and the back button (design D2); verify with unit tests and stories covering bottom-sheet "A sheet may cover the whole screen" (all scenarios), "The sheet rises from the bottom edge on entry" (both scenarios), route/timetable "The concert sheet shows a discovered concert" ("Dismiss sheet with the close button or Escape", "Dismiss sheet via swipe down", "Dismiss sheet via browser back button", "Display venue information", "Google Maps link", "Ticket / official info link") and concert-sheet "Concert sheet computes URLs and handles touch dismiss"
- [x] 1.2 Open and close the sheet through `IViewTransitionService` with the shared `sheet-container` transition name, the timings of design D2, the full-screen open and close when the card is absent and the reduced-motion fade; verify with a Playwright test that reads the `::view-transition-group(sheet-container)` animation's duration and the old and new opacities, from the Timetable, the Concerts view and Welcome's demo timetable, covering concert-sheet "The concert sheet opens full screen from its card" (all scenarios)
- [x] 1.3 Run the flow "tap a card → sheet grows → drag down → sheet shrinks into the card" in Playwright Chromium at a 390 px phone size against a local build; verify with the flow screenshots (`bun run e2e:flows`) that the card's place is empty while the sheet is open and the card is back after closing
- [x] 1.4 Annotate the Welcome route's tests of the demo data (Tokyo home, no past concert, the 5-artist minimum, the 30-concert stop, unresolved performers) and of a card tap opening the concert sheet with route/welcome "The Welcome demo timetable shows live concerts of curated artists", adding the tests that do not exist yet; verify each annotated test fails when its behaviour is removed

## 2. frontend: bell, tab and hype motion

- [x] 2.1 Swing the bell and pop the badge when the unread count rises (design D4); verify with unit tests of the count comparison and a story (reduced-motion tag) covering page-header "The bell swings when a notification arrives" (all scenarios)
- [x] 2.2 Add outlined and filled icons for the four tabs and the hop on a fan's tap only (design D5); verify with a story (reduced-motion tag) covering bottom-nav-bar "The selected tab's icon hops and fills" (all scenarios)
- [x] 2.3 Flash the artist's colour when a hype level rises, not on a revert (design D6); verify with unit tests and a story (reduced-motion tag) covering route/my-artists "Raising a hype level flashes the artist's colour" (all scenarios)

## 3. frontend: copy

- [x] 3.1 Replace the empty-state texts in `src/locales/ja/translation.json` and `src/locales/en/translation.json` with i18n "Empty screens speak in the friend voice"; verify with the `storybook-ja` stories of the four empty states (320 px viewport, no text cut off) covering "Empty My Artists in Japanese" and "Empty notifications in English", and update the test of celebration-overlay "Follows but no concert yet" so it reads the empty state's new title

## 4. frontend: release

- [x] 4.1 Cut a pre-release of frontend to the preview hostname once sections 1 to 3 are merged (cloud-provisioning `docs/runbooks/prod-image-tag-pinning.md`, "Preview and promotion"); verify the preview serves the release's commit
- [ ] 4.1.1 Keep Tickets and Timetable in place when their tab opens (found in the owner's first check, design D9), merge it and cut a new pre-release
- [ ] 4.2 (owner) On an Android phone, check on `https://preview.liverty-music.app`: opening and closing a concert from the Timetable (tap, close button, drag down, back), the bell on a new notification, the tab hop, the hype burst and the empty screens; approve or list what to fix
- [ ] 4.3 Promote the approved pre-release to production and check in production (read-only) that the release's image is running
