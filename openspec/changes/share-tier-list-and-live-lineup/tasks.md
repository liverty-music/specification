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

## 6. frontend: first preview

- [x] 6.1 Once no other change holds a frontend preview, publish the pre-release; verify on `https://preview.liverty-music.app` that a guest reaches the tier list preview from Welcome (owner rejected it on 2026-12-13; the revision follows in sections 7 to 11)

## 7. specification: event catalogue for the revision (components/infrastructure/fan/web/global/share-preview)

- [x] 7.1 In `docs/analytics/event-catalog.md`, add `my_artists.view.changed`, `home_area.prompt.shown` and `home_area.chosen`, add `excluded_count` to `tier.shared`, and in the guide events' moments add `myArtists.tier` and remove `timetable.myArtists` and `myArtists.hype` (design.md decision 15); merge, and verify the rows are on `main`
- [x] 7.2 Update `docs/fan-story-map.md` for the two onboarding stories, the home-area prompt in place of the sheet, the Tier view and the guide moments that remain; merge with 7.1

## 8. frontend: home area and onboarding stories (components/infrastructure/fan/web/global/home-area-selector, stories/recommend-liverty-music-to-a-friend)

- [x] 8.1 Add `needsHomeArea` to the route configuration of the Timetable and My Artists, and one router hook that opens the home-area prompt when the person has no home (design.md decision 3); remove each route's own check and the home-area sheet; verify tests for home-area-selector "A guest reaches the Timetable without a home", "New account without a home opens the Timetable", "Signed-in fan without a home opens My Artists", "Sheet left without a choice", "Guest after onboarding closes the sheet", "My Artists with no follows" and "Concert page does not ask", and sign-up-or-sign-in "Sign-up from the concert page without a home"
- [x] 8.2 Build the home-area prompt: the dim layer with the spot left clear, the line and `home-area-selector` beside the spot, dialog semantics and focus kept inside, 「あとで」 for a guest after onboarding, and register it with `PromptCoordinator`; on the Timetable, animate the cards into their columns after the choice (none under reduced motion); verify "The prompt does not hide what it explains" at 320 px and 375 px, celebration-overlay "Celebration plays after the home-area sheet closes" and "Celebration gated on timetable readiness", guide-moment "Home-area sheet open", complete-onboarding "Completion latches after choosing the home area on arrival" and timetable "Home area chosen on arrival, timetable served from session data", and report `home_area.prompt.shown` and `home_area.chosen`
- [x] 8.3 Choose and keep the onboarding story from the tab's first arrival (design.md decision 2); make Discovery's progress link 「次へ」 to the Tier view for the tier list story, and open the Timetable after a completed share or download on that story; verify discovery "A friend from a tier list", my-artists "Share from the Tier view", and the story's "The friend makes a tier list first", "A visitor from an advertisement" and "The friend leaves the share"
- [x] 8.4 Show Welcome's line by campaign (`tier`, `timetable`); verify welcome "From a tier list on X" and "Any other visitor"

## 9. frontend: My Artists views (components/infrastructure/fan/web/route/my-artists)

- [x] 9.1 Add the list and Tier views with the swap tile, the address `view=tier`, the remembered view and Edit switching to the list view, reporting `my_artists.view.changed` (M3 measures from the `m3-design` skill); verify tests for "Switching views", "The last view is remembered", "The device keeps nothing", "Edit from the Tier view" and "Link to the Tier view"
- [x] 9.2 Build the Tier view's rows with their notification lines, moves by drag and by tap-then-row, hype saves as with the dots, 「画像に載せない」 kept on the device and forgotten on unfollow (design.md decisions 4 and 5); verify tests for "Rows follow the hype levels", "Right after following", "Move to AWAY by tapping", "Keep an artist off the image", "Bring a Watch artist onto the image" and "Save fails", and keyboard and screen-reader use of a move
- [x] 9.3 Make the header Share switch to the Tier view on the list view and open the preview on the Tier view, disabled when no artist is in a row; draw the tier list from the Tier view's rows and add `excluded_count` to `tier.shared`; verify "Share from the list view", "Everyone kept off the image", "Edit mode" and the image's "Rows follow the Tier view"
- [x] 9.4 Replace the guide moments `myArtists.hype` and `timetable.myArtists` with `myArtists.tier` (design.md decision 6), and remove the code of the two; verify "First visit to the Tier view", "Sharing without moving", "A fan who set a level before", guide-moment "Replay the hype moment" and page-help "Seen guide moments are kept at sign-up" and "Hype snack flags cleared at sign-up"
- [x] 9.5 Show the hype snack to signed-in fans only and not for moves in the Tier view; verify my-artists "Guest picks Home" and the other scenarios of "A hype change says where new concerts are pushed", and signup-prompt-banner "A guest changes a hype level on My Artists" and "The concert sheet's notification button"

## 10. frontend: images, Timetable and fixes

- [x] 10.1 Remove the hashtag, closing line and address from the three drawings and give their height to the rows or concerts; put the hashtag into the share text (design.md decision 8); verify my-artists "Nothing below the rows" and "More artists than fit", the lineup scenarios "A full year" and "More concerts than fit", and look at the PNGs of task 3.1 and 4.2 again in both languages
- [x] 10.2 Hide Timetable's share action from guests; verify timetable "A guest sees no share action" and "A fan has marked no concert", and update `e2e/functional/timetable-share.spec.ts`
- [x] 10.3 Update the Timetable and My Artists help sections; verify page-help "Timetable help content" for a fan and a guest, and "My Artists help content"
- [x] 10.4 Make a guest's Tickets read nothing from the server and show the invitation, then search every route a guest can open for another call that needs an account (design.md decision 14) and fix each; verify roam-app-as-guest "Guest navigates to Tickets after timetable" with a test that fails before the fix
- [x] 10.5 Show a country's name for an area code outside Japan in `displayName` and `translationKey`, checking every caller; verify i18n "A venue outside Japan" with a test that fails before the fix
- [x] 10.6 Drop concerts before today's date in Japan from Welcome's sample and from Discovery's follow lookup; verify welcome "No past concert in the demo" (the requirement "The Welcome demo timetable shows live concerts of curated artists", added by add-playful-motion-to-fan-web), discovery "Only past concerts" and "No notification for an artist with only past events", each with a test that fails before the fix
- [x] 10.7 Update the story's Playwright test "From Welcome to a shared tier list" and "The friend starts" for the new path, at a phone's width against a local build with `navigator.share` replaced; verify it passes

## 11. frontend: preview and release

- [x] 11.1 Once no other change holds a frontend preview, publish the pre-release; verify on `https://preview.liverty-music.app` both onboarding stories as a guest, the home-area prompt on the Timetable and the Tier view, and that no console error appears

## 12. frontend: the owner's Android review (design.md decision 21)

- [x] 12.1 Change the Japanese and English copy and the manifest, and make the brand vocabulary check fail on 推し and 地元; verify the check fails before the copy change and passes after, and the welcome, my-artists and app-shell tests
- [x] 12.2 Ask the home area on the Timetable only, with no 「あとで」 and the choices at the bottom; verify home-area-selector tests, each new one failing without the change, at 320 px and 375 px
- [x] 12.3 Show Welcome to a returning guest; verify the welcome tests, failing before the change
- [x] 12.4 Give the swap tile one position on Discovery and My Artists; verify a test that compares both screens, failing before the change
- [x] 12.5 Make the Tier view and the tier image share one design with unstretched cards, move Share under the rows with no preview sheet, and remove the header button; verify my-artists and share-preview tests
- [x] 12.6 Move a card with no long press; verify with touch input that a swipe on a card moves it and that tap-then-row still works, failing before the change
- [x] 12.7 Build the tutorial screen and use it for every guide, removing the coach mark and the guide line; verify guide-moment and coach-mark tests, stories, reduced motion and the sound setting
- [x] 12.8 Drop Firefox from the frontend's AGENTS.md "Supported browsers"; verify `make lint`
- [x] 12.9 Update both stories' Playwright tests; verify they pass against a local build
- [x] 12.10 Update `docs/analytics/event-catalog.md` and `docs/fan-story-map.md` in specification for decision 21, merge, and verify on `main`

## 13. frontend: second preview and release

- [x] 13.1 Publish the pre-release; verify on `https://preview.liverty-music.app` both onboarding stories as a guest, the tutorial screen, the home-area prompt and the Tier view, and that no console error appears
- [x] 13.2 Owner, on an Android phone: walk through both onboarding stories on the preview hostname, post the tier list, then one and both live lineup images, as far as the composer of X, LINE and Instagram (no need to publish), and approve the change; the session records in design.md which apps took two images and the text
- [x] 13.3 Promote the release; verify in production, read-only, that My Artists shows the swap tile and the Tier view's Share button and that PostHog receives `my_artists.view.changed` and `tier.shared`

## 14. frontend: picking concerts by tearing tickets (design.md decision 23)

- [x] 14.1 Build `timetable/pick` and open it from the share action when the live lineup holds fewer than 3 concerts, removing the empty preview's sample; verify the scenarios of "Picking concerts by tearing their tickets" and "Share an image of upcoming concerts" with tests and stories
- [x] 14.2 Draw a lineup with no Paid concert as the poster's line-up; verify with a test that fails before the change
- [x] 14.3 Publish the pre-release and verify on the preview hostname; the owner tries it on an Android phone and approves it (with 13.2), then promote (13.3)
  Released on 2026-12-18 as frontend v1.200.0 without a preview check, on the owner's word; this also shipped the pre-releases v1.195.0 to v1.199.0. The owner then checked production on Android (2026-12-18, 2026-12-19): sharing to X, LINE and Instagram with both images and the text, and the ticket-tearing screen, were confirmed (13.2 and 14.3).

## 15. frontend: owner's check of production (design.md decision 24)

- [x] 15.1 Remove 「アカウント不要・30秒で体験」 and the Timetable line of the Welcome note, so that only a friend from a shared tier list reads a line; verify welcome "From a tier list on X", "From a Timetable share" and "Any other visitor" with a test that fails before the change
- [x] 15.2 Put the LED wall above a target that fills the screen, so that on Discovery it covers none of the bubble field, and check the other guide moments for the same overlap; verify guide-moment "The words do not cover the target" with a test that fails before the change
- [x] 15.3 Give the kept-off row the single label 「画像に載せない」 and drop 「（Hype はそのまま）」; verify my-artists "The kept-off row has one label" with a test that fails before the change
- [x] 15.4 Keep the fan on the Tier view after a share on the tier list story; verify recommend-liverty-music-to-a-friend "The friend makes a tier list first" and complete-onboarding "A friend on the tier list story reaches the Timetable by the bottom navigation" with a test that fails before the change
- [x] 15.5 Release the frontend and verify in production, read-only, that Welcome shows no account line and the Discovery tutorial leaves the bubbles clear
  Released as frontend v1.203.0 (liverty-music/frontend#1320, merged without the Gemini review on the owner's word: quota). All frontend deployments run v1.203.0; the post-deploy smoke passed. The owner checked it on Android on 2026-12-18 and found no problem.
- [x] 15.6 Draw every concert of the live lineup images in one style, and fill a poster of 4 artists or fewer (design.md decision 23); verify timetable "Every concert has one style" and "A poster of few artists fills its area" with tests that fail before the change
  Released as frontend v1.204.0 (liverty-music/frontend#1321, merged without the Gemini review on the owner's word: quota). The owner checked it on Android on 2026-12-18 and found no problem.
  13.3, read-only on 2026-12-19: PostHog holds `my_artists.view.changed` (29 events), `tier.shared` (6) and `share.preview.opened` (16) from the last 3 days, the last of the first two on 2026-12-18 after v1.203.0 went out; raw counts, without the test-account filter.
