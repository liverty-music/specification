## 1. specification

- [x] 1.1 Add `hype_set_by` to `FollowedArtist` in `proto/liverty_music/entity/v1/follow.proto`; verify `buf lint`, `buf format -d` and `buf breaking` pass in CI
- [x] 1.2 Add the `quest.*` events and the new `quest_ticket` values to `docs/analytics/event-catalog.md`, and mark the values no longer sent; verify the PR's catalogue check passes
- [x] 1.3 Merge, publish a GitHub Release and verify BSR generation succeeded for its version

## 2. backend

- [x] 2.1 Return `hype_set_by` from the Follow mapper of `FollowService.List`, with a unit test for "One level chosen by the fan"; verify it fails without the mapping
- [x] 2.2 Release, and verify in production that the rollout is healthy and `FollowService.List` logs no errors

## 3. frontend

- [x] 3.1 Consume the new types; the follow store keeps `hypeSetBy` for signed-in fans and `fanHasSetHype` reads it; unit tests cover default, inference and fan
- [x] 3.2 Add the Quest entity (kinds, priority, open and done rules) with one unit test per scenario of `components/entity/quest`
- [x] 3.3 Record share presses (tier list, lineup images) in `quest.shared`; unit test "Share pressed and cancelled"
- [x] 3.4 Add the small ticket (drawings, paper, hook, stub) from `prototype/`, with Storybook stories for all eight; verify in the Storybook visual project at 320 px and 412 px in ja and en
- [x] 3.5 Place tickets in empty lanes (seats, session state, empty Timetable row, when they are shown) with tests for the placement scenarios of `quest-ticket`; verify with Playwright on a local build at 412×915 that no scroll position shows two
- [x] 3.6 Add entrance, opening, tilt, あとで, actions per Quest and the blocked push ticket, with tests for those scenarios
- [x] 3.7 Add completion (stamp, perforation, tear, paper bits, message, stub, next ticket, snack), the `stamp` paper sound, vibration, reduced motion and the animation setting, with tests for those scenarios; record a video of each motion on a local build and compare it with the prototype
- [x] 3.8 Keyboard, focus return, dialog name and announcements, with tests; check with the a11y tree that drawings are hidden
- [x] 3.9 Send the `quest.*` events and `quest_ticket` values, with tests including analytics off
- [x] 3.10 Remove the post-signup dialog, the post-signup celebration path, the Timetable prompt card and their texts, tests and flags; keep the My Artists prompt card and the first-launch confetti; verify `grep` finds no `postSignup` outside migration notes
- [x] 3.11 Add the `stories/complete-a-quest` E2E test and update the E2E tests that used the removed surfaces; verify the functional project passes
- [x] 3.12 Add `@spec` annotations for every added or modified scenario of this change and verify the scenario coverage script reports none missing
- [x] 3.13 After checking for held pre-releases, publish a `fan-web` pre-release to `preview.liverty-music.app`; verify there with a Chrome performance trace (4× CPU) that the Timetable's first paint of dates is no slower than on production and that scrolling past the tickets drops no frames
- [x] 3.14 Ask the owner to check the preview on the Android device (motion, sound, vibration, legibility, sign-up, install, push) and approve
- [x] 3.15 Promote to production and verify on `https://liverty-music.app` that tickets appear and complete, with read-only checks and the `quest.ticket.shown` event arriving in PostHog
- [ ] 3.16 Fix the push Quest counting as done when only the browser, not the backend, holds the push subscription; the test "registration failed, then the Timetable opens again" fails without the fix
- [ ] 3.17 Stop the gloss sweep and the scroll-linked foil when the app's animation setting is off, with a test
- [ ] 3.18 Keep places per session instead of a place per Quest: fill them from the top in priority order each time the Timetable opens, and always put the first on the first date; one test per scenario of "The first view holds a ticket", "Further tickets stand apart" and "Tickets stand in priority order"; verify on a local build at 360×640 and 412×915 that one whole ticket is on the screen before any scroll, also when every lane of the first date holds a concert
- [ ] 3.19 Release 3.16 to 3.18 and verify them on `https://liverty-music.app`

## 4. specification (before the archive)

- [x] 4.1 Edit the Purpose of `global/prompt-card` (My Artists only), `global/celebration-overlay` (no post-signup tier) and `global/notification-prompt` (the push quest ticket instead of the post-signup offer) on the change's branch; verify no Purpose names a removed surface
- [x] 4.2 After the `fan-web` release reaches production and `quest.ticket.shown` arrives in PostHog, mark the four `quest.*` events `active` in `docs/analytics/event-catalog.md` on the change's branch; verify the catalogue lists them as `active`
