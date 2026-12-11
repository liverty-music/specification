## 1. specification: event catalogue (components/infrastructure/fan/web/global/share-preview)

- [x] 1.1 Add `share.preview.opened` and `tier.shared`, the property `images` of `timetable.shared`, and the moment `timetable.myArtists` to `docs/analytics/event-catalog.md` (design.md decision 8), and merge; verify the rows are on `main`

## 2. frontend: share preview (components/infrastructure/fan/web/global/share-preview)

- [x] 2.1 Make `shareFile` accept one or more files and download all of them where files cannot be shared, and add the campaign `tier` to `shareAddress`; verify unit tests for share-preview "Browser that cannot share files" and recommend-liverty-music-to-a-friend "Each share names what was shared"
- [x] 2.2 Add the events of design.md decision 8 to `src/services/analytics-events.ts`; verify the frontend's catalogue check passes against `main` of specification
- [x] 2.3 Build the `share-preview` component on `bottom-sheet` (design.md decision 5; M3 measures from the `m3-design` skill), drawing every image before the share button is enabled; verify component tests for each scenario of share-preview, and stories for one image, two images, none selected, drawing, failed and empty, one of them at 320 px

## 3. frontend: tier list (components/infrastructure/fan/web/route/my-artists)

- [x] 3.1 Port the `tier` drawing of `references/samples.html` (design.md decision 3); verify, side by side with the sample given the same artists, that it looks the same, and verify unit tests for my-artists "Rows follow the hype levels" and "More artists than fit", share-preview "Private details", and look at the PNG with 3 artists, with 30 at one level, with 10 at each level, and with 28, 1 and 1 in both languages
- [x] 3.2 Add the Share button (share icon and "Share") to the page header and open the preview from it, reporting `share.preview.opened` and `tier.shared`; verify component tests for "A guest's first tier list", "Only Watch artists", "Edit mode" and share-preview "Opened and shared"
- [x] 3.3 Change the line of the hype dots' guide moment in both languages; verify the tests of "The hype dots' guide moment"
- [x] 3.4 Make the celebration overlay report to `PromptCoordinator` that it is open, until its exit has finished, and close on `click` alone (design.md decision 6); verify a test that a guide moment requested during a guest's celebration waits, and survives a long tap that dismisses it, with and without reduced motion, failing without the fix
- [x] 3.5 Add the guide moment `timetable.myArtists` on the My Artists tab; verify tests for timetable "After the celebration" and "A fan who set a level before"
- [x] 3.6 Add the My Artists help section; verify the page-help test "My Artists help content"

## 4. frontend: live lineup (components/infrastructure/fan/web/route/timetable)

- [x] 4.1 Select the concerts of the live lineup; verify unit tests for "Ticket Journey decides what is drawn", "Several artists play one concert", "This year's concerts in December" and "More concerts than fit"
- [x] 4.2 Port the `poster` and `grid` drawings of `references/samples.html` (design.md decision 3); verify, side by side with the samples given the same concerts, that they look the same, and verify a unit test for "The column does not tell where the fan lives", and verify tests for "A full year" and "One month in one column", and look at both PNGs with 1, 5 and 12 concerts (Paid only, outline only, and mixed) in both languages
- [x] 4.3 Open the preview from the share action and remove the list image (`timetable-image.ts`, `upcoming-concerts.ts` where unused); verify component tests for "Share the live lineup", "A guest has marked no concert", "Only another year is marked", "Ticket Journeys cannot be read" and "Nothing to share", and update `e2e/functional/timetable-share.spec.ts`
- [x] 4.4 Update the Timetable help section; verify the page-help test "Timetable help content"
- [x] 4.5 Make the sensitive-property filter match property names by their words, so that `images` is not taken for an age and dropped; verify unit tests for analytics "Sensitive categories never leave the app" and that the E2E test of "Share the live lineup" receives `images`

## 5. frontend: the friend's side (stories/recommend-liverty-music-to-a-friend)

- [x] 5.1 Show the Welcome line for the campaigns `tier` and `timetable`; verify tests for welcome "From a tier list on X" and "Any other visitor"
- [x] 5.2 Write the story's Playwright test for "From Welcome to a shared tier list" and "The friend starts", at a phone's width against a local build with `navigator.share` replaced; verify it passes

## 6. frontend: preview and release

- [x] 6.1 Once no other change holds a frontend preview, publish the pre-release; verify on `https://preview.liverty-music.app` that a guest reaches the tier list preview from Welcome
- [ ] 6.2 Owner, on an Android phone: on the preview hostname post the tier list, then one and both live lineup images, as far as the composer of X, LINE and Instagram (no need to publish), and approve the change; the session records in design.md which apps took two images and the text
- [ ] 6.3 Promote the release; verify in production, read-only, that My Artists shows the Share button and that PostHog receives `share.preview.opened`
