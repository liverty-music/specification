## 1. specification: analytics catalogue

- [x] 1.1 Add `welcome.film.selected` and `welcome.hero.viewed` with the properties of design.md decision 9 to `docs/analytics/event-catalog.md` and merge it; verify that both rows are on `main`, where frontend CI reads them

## 2. frontend: the renderer and the six films

- [x] 2.1 Port the film clock, the choreography of the six films and the resolution rule from `prototype/index.html` as pure functions (decisions 2, 5, 6); verify unit tests for "The name is built from Live and Liberty" (each film complete within 4 seconds), "The bleed follows the movement", "Pieces drop out in Signal only", "A slow device" and "A slow display"
- [x] 2.2 Port the WebGL2 passes and the six scene shaders, with colours from the tokens (decisions 2, 8); verify by rendering each film in the prototype and in the app at the same 6 moments and the same size, side by side on a PC-shaped and a phone-shaped screen, and attach the sheets to the PR
- [x] 2.3 Add the flash test of decision 7 for the six films at 320×180 and 180×390, taps included; verify "Every film stays within the limit", and that the test fails for a film made to blink 5 times a second

## 3. frontend: the opening on Welcome

- [x] 3.1 Add `<welcome-opening>` with the name as text, the tabs, the pause control and the scroll control (decisions 3, 4), its Japanese and English strings, and named stories for playing, paused, reduced motion, text only and a 320px width; verify component tests for "Horizon plays first", "Another film", "The same film again", "A narrow phone", "Pause and continue", "A tab ends the pause", "Still picture", "Switching still pictures", "The film stops while it plays", "Screen reader" and "A tap on the name"
- [x] 3.2 Put the opening before the hero in the Welcome route, remove `welcome-wordmark`, and make `ambient-glow` rest behind the opening and use magenta and lime (decisions 1, 5); verify tests for "Out of sight", "Ambient background rests behind the opening" and "Ambient background is decorative and non-blocking"
- [x] 3.3 Send the two events (decision 9); verify tests for "Selecting a film", "Playing the same film again" and "Reaching Screen 1"
- [x] 3.4 Update the E2E tests, the smoke test and the scripts that expect the headline or the buttons on the first screen (`git grep -l "welcome-see-preview\|welcome-get-started\|welcome-login" e2e scripts`), and add an E2E test that runs under the production Content-Security-Policy: Welcome opens, `data-drawn` becomes true, another tab is selected, the scroll control leads to the headline, and the demo is reached; verify it covers "First sight of Welcome", "The scroll control leads to Screen 1", "Scrolling before the name is complete", "Reduced motion jumps" and, with WebGL2 switched off, "The browser cannot draw the film"
- [x] 3.5 Look at the built app in a browser at 412×860 and 1920×1080, from the opening to the demo, with and without preview data and with reduced motion; verify no console error, no sideways scroll, the controls clear of the picture's letters, and at most 16.7 ms per picture for Horizon at 1920×1080 on the development PC, and attach screenshots to the PR

## 4. frontend: release

- [x] 4.1 Merge, wait for the image of the merge commit, and publish a release; verify on `https://liverty-music.app/welcome` that the opening reports `data-drawn="true"`, plays Horizon and switches the film with the tabs, and that PostHog receives `welcome.film.selected` and `welcome.hero.viewed`

## 5. specification: after the release

- [x] 5.1 Name the opening in the Purpose of `openspec/specs/components/infrastructure/fan/web/route/welcome/spec.md` ("opens with the service name on a screen of its own, introduces the product, ..."); verify `openspec validate --specs --strict` passes
- [x] 5.2 Mark `welcome.film.selected` and `welcome.hero.viewed` `active` in `docs/analytics/event-catalog.md`, after task 4.1 saw PostHog receive both; verify that both rows read `active` on `main`

## 6. frontend: findings of /opsx:verify on v1.210.1

- [x] 6.1 A display that refreshes slowly by itself gets its full resolution back also when the film's first window was late (`opening-resolution.ts`: the trial's first interval is then taken from the busy start, the three steps seem to gain, and the picture stays at 37%); verify a test of "A slow display" with a busy start at 40 Hz fails without the fix and passes with it
- [x] 6.2 Switching reduced motion on while the page is open also stops the ambient background (`ambient-glow.ts`), the selected tab stays in view after a rotation or a resize (`welcome-film-tabs.ts`), the controls keep clear of the left and right safe-area insets (design.md decision 4), and a tap's bleed runs along the rays from the tapped point for the whole tap (decision 4, `opening-films.ts`); verify a test for each that fails without its fix
- [x] 6.3 Make the tests fail when the behaviour breaks: annotate a test with the new scenario "A busy start"; play, pause and tab changes on the real player ("Another film", "The same film again", "A tab ends the pause"); the picture itself for "Out of sight" and "Pause and continue"; a second tap 0.6 to 1 second after the first, which the flash limit of decision 7 depends on; the drawn pictures for "Pieces drop out in Signal only" and "The bleed follows the movement"; a reduced-motion change while the opening is shown; the opening filling the viewport with `[Get Started]` and `[Log In]` outside it ("First sight of Welcome"); `resting` bound on the ambient background in the route; and check that "A narrow phone" fails without the centring of the selected tab. Verify by breaking each behaviour once and quoting the failing test
- [x] 6.4 Merge, publish a release and check on `https://liverty-music.app/welcome` that the opening reports `data-drawn="true"`, plays Horizon, switches the film with the tabs and keeps its full resolution after the app has started

## 7. frontend: a first visit on a slow network (design.md decision 11)

- [x] 7.1 The 5-second limit of `/config.json` ends when the whole answer has arrived (`public/config-prefetch.js`, `shared/config/app-config.ts`); verify a test of "The app's files load slowly" that fails without the fix and passes with it, and that "Configuration request times out" still holds
- [x] 7.2 Take the fonts out of the start-up stylesheet and add the 50 kB budget to the build's size check; verify "The start-up stylesheets of a build", and that the check fails on the build without the fix
- [x] 7.3 Precache the fonts of the virtual ticket in the service worker; verify a test of "A design never shown, without a connection" that fails when the fonts are left out of the precache
- [x] 7.4 Search the four apps for the same two kinds of fault: a time limit that keeps running until code loaded later reads the answer, and a file that the build embeds into a start-up script or stylesheet; fix each one and list the result in the PR
- [x] 7.5 Merge, publish a release and check on `https://liverty-music.app/welcome` on Slow 4G with an empty cache that the app starts and the opening reports `data-drawn="true"`; verify the start-up stylesheets' compressed size on production, and that a virtual ticket's designs keep their typefaces offline

## 8. frontend: a file of one screen does not stop the app (design.md decision 12)

- [x] 8.1 Import every screen when it is first opened and take the bar's tabs from the app's route table; verify a test of "Another screen's file cannot be loaded" that fails without the fix and passes with it, that the tests of `bottom-nav-bar` "Active tab reflects the displayed route" still pass, and that the cold-load times of Discovery and Timetable (`scripts/measure-cold-load.ts`) are no worse
- [x] 8.2 Make the reload during start-up work in the Bun build; verify on a production build a test of "The opened screen's file cannot be loaded at the start" that fails without the fix and passes with it, and that a failed fetch ahead of need still causes no reload
- [x] 8.3 Merge, publish a release and check on `https://liverty-music.app/welcome` that the opening is shown with the file of Timetable blocked, and that blocking a file of Welcome at the start reloads the app once

## 9. frontend: a start-up script that cannot be loaded (design.md decision 13)

- [ ] 9.1 Reload once, then show the static error page, when a script the app needs to start cannot be loaded; verify on a production build tests of "A script needed to start fails once" and "A script needed to start keeps failing" that fail without the fix and pass with it
- [ ] 9.2 Check the admin, organizer and reception pages for the same blank page; fix each one or list it in the PR with the reason
- [ ] 9.3 Merge, publish a release and check on `https://liverty-music.app/welcome` that refusing the entry script once reloads the app and draws the opening, and that refusing it every time shows the error page
