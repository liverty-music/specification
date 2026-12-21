## 1. frontend (components/infrastructure/fan/web/global/app-shell)

- [ ] 1.1 Add `e2e/functional/shell-steady-on-screen-change.spec.ts` for the scenario "A screen change in a browser tab does not move the shell": it gives the document an extra scroll range, enters the Timetable from another tab with a saved place, and asserts in every animation frame that the document's `scrollTop` is 0 and the tops of the bottom navigation bar and the page header do not move. Run it on the base commit and quote the failure, then after 1.2 and 1.3 and quote the pass
- [ ] 1.2 Replace `scrollIntoView` in `TimetableGrid`'s `scrollAnchor` setter and in `jumpToMonth` with a computed `scrollTo` on the scroll container, update the explaining comment, and verify the Timetable stories that keep the place across re-entry and data landing pass (`bun run test-storybook`, the timetable-grid stories)
- [ ] 1.3 Make `app-shell` `position: fixed` with `block-size: 100dvh` kept, and verify `app-shell-scroll-lock`, `fan-shell-layout`, `page-scroll` and `nav-bar-steady-on-tab-change` specs and the `app-shell` stories pass in Chromium (WebKit runs in CI)
- [ ] 1.4 Before the PR merges, check the fixed shell on the Pixel in a Chrome tab against the local build (USB debugging with the port reversed): re-enter the Timetable 12 times, reading the document's `scrollTop` and the navigation bar's top in every frame, and focus a text field (the Discovery search) to read the shell's box with the keyboard open. It passes with 0 frames of a document scroll above 0, the bar's top constant, and the field not covered by the shell. When no Pixel is connected, write that in `design.md` and leave the check to 2.1
- [ ] 1.5 Merge, release and verify the new image runs in production (rollout and logs, read-only)

## 2. Owner's check

- [ ] 2.1 The owner opens the production fan web app on the Pixel in a Chrome tab, switches to the Timetable tab from Tickets and My Artists several times, and confirms the navigation bar stays still; then opens the installed app and does the same (owner only; Android only)
