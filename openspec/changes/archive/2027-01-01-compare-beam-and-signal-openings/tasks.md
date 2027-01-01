## 1. specification: events and policy

- [x] 1.1 Add `welcome.opening.viewed` and `welcome.sound.played` with the properties of design.md decision 3 to `docs/analytics/event-catalog.md`, the exception for `$feature/<flag key>` to its naming rule, and the warning not to break results down by that property; point the row of `welcome.hero.viewed` to the requirement "The opening reports which film was seen, heard and left" and list its film values there; replace the references to the non-existent capability `product-analytics`; verify that the rows are on `main`, where frontend CI reads them
- [x] 1.2 Allow device-assigned experiments before sign-in in `docs/analytics/feature-flag-policy.md` and remove its references to the non-existent capability `feature-flag-management` (decision 4); verify that `git grep -E 'feature-flag-management|`product-analytics`' -- docs` finds nothing once 1.1 is done too

## 2. frontend: the sounds

- [x] 2.1 Synthesize the two film sounds and the two tap sounds in `src/routes/welcome/opening/sounds/`, loaded when the visitor turns the sound on (decision 5); verify with browser tests that each begins with its film, that both films are at -18 LUFS and both taps at -22 LUFS within 1, a peak below 0.93, a loss of at most 5 dB without the range below 400 Hz, and the rise at the moments of decision 5
- [x] 2.2 Make the sounds without holding the picture (decision 5); verify by measurement, with the main thread slowed down four times, that no step takes longer than about 0.1 seconds
- [x] 2.3 (owner) Listen to the finished sounds beside the version chosen on 2027-01-01; verify that the approval is recorded in design.md

## 3. frontend: the opening

- [x] 3.1 Add the choice of the film (decision 1) with its storage key and the route's `film` value; verify unit tests for "First visit", "Equal shares", "Later visit", "The device keeps nothing", "A named film", "A named film on a new device" and "An unknown name"
- [x] 3.2 Remove `welcome-film-tabs`, its strings, stories and tests, and the idle compiling of the other films (decision 7); verify the tests of "First sight of Welcome", "Still picture", "A named still picture", "The browser cannot draw the film", "The film stops while it plays" and "Screen reader", and that `git grep -i "film-tab"` finds nothing in `src`, `e2e` and `test`
- [x] 3.3 Let `AudioEngine` play a rendered sound from any moment, and let the player report when its clock runs and stands (decision 6); verify unit tests for "Pause and continue with sound", "Slow headphones", "Scrolling away", "The finished name", "Two quick taps with sound" and "Taps without sound", and a browser test with a set output delay of 0.2 seconds that the sound's offset minus that delay differs from the film clock by less than 0.1 seconds after a start, a pause and a return from the background
- [x] 3.4 Add the sound control with its Japanese and English names and named stories for sound off, sound on and a film without a sound, at 320px too (decision 7); verify component tests for "Welcome opens silently", "Turning the sound on", "Turning the sound off", "A film without a sound", "Sound Effects off", "The sound cannot be loaded", "Pause and continue" and "The sound ends the pause"
- [x] 3.5 Send the events of decision 3 and remove `welcome.film.selected`; verify tests for "An assigned film", "A film named by the address", "A still picture is not counted", "Hearing the film", "Reaching Screen 1" and "Analytics off", and with the real SDK that the exposure event keeps the app's variant while the SDK holds another value for the same flag
- [x] 3.6 Update the E2E test of the opening: under the production Content-Security-Policy `/welcome?film=signal` and `/welcome?film=beam` report `data-drawn="true"`, the sound is turned on and made, and the scroll control leads to the demo; verify it passes against the built app, and look at the built app at 412×860 and 1920×1080 with and without reduced motion, with the screenshots in the PR

## 4. frontend: release

- [x] 4.1 Merge, wait for the image of the merge commit and publish a release; verify on `https://liverty-music.app/welcome` that a new device sees Beam or Signal and sees the same film after a reload, that `?film=` plays all six films, that the sound of both films plays, and that PostHog receives `welcome.opening.viewed` with the matching `$feature/welcome-opening-film`, and `welcome.sound.played`
- [x] 4.2 Send the kept events that are still unsent when the page is left or hidden (decision 3); verify the test of "A visit ends while kept events are being sent", which fails without the change, and, after the release, that on production a visit which ends while the film draws still sends its events

## 5. cloud-provisioning: the Experiment as a draft

- [x] 5.1 (owner) Add the scopes `feature_flag:write` and `experiment:write` to the PostHog personal API key `pulumi-posthog-management-<YYYYMMDD>`; verify that the key's page in PostHog lists both
- [x] 5.2 File the issue in `liverty-music/specification` that starts, ends and evaluates the Experiment, with the conditions of design.md "Migration Plan"; verify that it names the end condition, the metric and the three steps
- [x] 5.3 Declare the flag `welcome-opening-film` with the description block of the flag policy (its `[ISSUE]` is that of 5.2) and the Experiment in state `draft` in `src/posthog/components/product-analytics.ts` (decision 2), and add both scopes to `docs/runbooks/frontend-error-tracking.md`; verify that the prod preview shows exactly these two new resources
- [x] 5.4 (owner) Run the prod `pulumi up` from the Pulumi Cloud console; verify that PostHog shows the Experiment as a draft with the exposure event `welcome.opening.viewed`, the variants `beam` and `signal` and the metrics of decision 2, and that the next preview shows no change to either resource

## 6. specification: after the release

- [x] 6.1 Move `welcome.film.selected` to "Removed events" and mark `welcome.opening.viewed` and `welcome.sound.played` `active` in `docs/analytics/event-catalog.md`, after 4.1 saw PostHog receive both; verify that the rows are on `main`

## 7. frontend: the waiting picture

- [x] 7.1 Draw the two waiting pictures as scenes of the opening player (decision 8, values of `prototype/index.html`); verify browser tests for "The waiting picture", "The waiting picture rests out of sight" and the flash limit of "No opening film flashes" on both pictures and the 0.5 seconds after the tap
- [x] 7.2 Give the opening its states, the button over the picture, "Tap to play" and the scroll control after 4 seconds, and remove the sound and pause controls of 3.4 with their strings, icons, stories and tests (decisions 7 and 8); verify component tests for "A tap starts Beam", "A tap starts Signal", "A swipe is no tap", "Keyboard", "A film that plays by itself", "The words appear", "A tap before the words", "The picture's name", "The first picture comes quickly" and "The first picture comes late", and a story per state at 320px and 1280px
- [x] 7.3 Make the sound while the opening waits and start it with the film (decisions 5 and 6); verify tests for every scenario of "The opening film plays with its sound", and that the E2E test hears one sound per tap
- [x] 7.4 Send `welcome.opening.viewed` from the waiting picture on; verify the tests of "An assigned film", "Hearing the film" and "A still picture is not counted"

## 8. frontend: the way through the screens

- [x] 8.1 Put the opening and Screen 1 into one sticky layer with snap points, `inert` and the fade (decision 10), and remove `setScrolled`; verify tests for "First sight of Welcome", "Reaching Screen 1", "Out of sight", "Scrolling away", "A phone on its side", "Reduced motion fades" and "Reduced motion jumps", and that the demo still starts when it is scrolled into view
- [x] 8.2 Add the changes of Beam, of Signal and of Screen 1 into the demo; verify browser tests for "Through the letters of Beam", "Into the record without a tap", "Signal's line", "Back again" and "Demo begins on scroll entry" at 412×860 and 1280×720, with pictures of the steps in the PR
- [x] 8.3 Hold the page while the visitor's film plays (decision 9); verify tests for every scenario of "The page holds still while the visitor's film plays"; "A tap while the page still scrolls" fails without the return to the start
- [x] 8.4 Extend the E2E test of the opening: under the production Content-Security-Policy, tap, film with sound, name, scroll control, Screen 1, demo, for both films; verify it passes in Chromium and WebKit against the built app
- [x] 8.5 In a pull request of its own, remove the fallbacks for browsers without `animation-timeline` or `position-area` (fan app and organizer console) and their exception in `AGENTS.md` "Supported browsers", because Safari has had both since version 26; the `timeline-trigger` fallback stays, because Safari has no such property; verify that `git grep -E "@supports.*(animation-timeline|position-area)"` finds nothing, that the stories of the components pass, and that CI's WebKit tests of the timetable pass

## 9. frontend: the second release

- [x] 9.1 Merge, wait for the image of the merge commit and publish a release; verify on `https://liverty-music.app/welcome` in an automated browser that a new device waits with Beam or Signal, that both films go from the tap to the demo without an error, and that PostHog receives `welcome.opening.viewed` before the tap and `welcome.sound.played` after it
- [x] 9.2 (owner) Open `https://liverty-music.app/welcome?film=beam` and `?film=signal` on a PC and on Android, with sound, and approve them; verify that the approval is recorded in design.md

## 10. specification: after the second release

- [x] 10.1 Say in the rows of `welcome.opening.viewed` and `welcome.sound.played` in `docs/analytics/event-catalog.md` that the first counts from the waiting picture on and the second also shows who tapped, and in issue #1807 that each variant is a film with its waiting picture, sound and change into Screen 1; verify both on GitHub
