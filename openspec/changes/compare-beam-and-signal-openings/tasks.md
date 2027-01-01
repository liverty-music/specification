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
- [ ] 4.2 Send the kept events that are still unsent when the page is left or hidden (decision 3); verify the test of "A visit ends while kept events are being sent", which fails without the change, and, after the release, that on production a visit which ends while the film draws still sends its events

## 5. cloud-provisioning: the Experiment as a draft

- [ ] 5.1 (owner) Add the scopes `feature_flag:write` and `experiment:write` to the PostHog personal API key `pulumi-posthog-management-<YYYYMMDD>`; verify that the key's page in PostHog lists both
- [x] 5.2 File the issue in `liverty-music/specification` that starts, ends and evaluates the Experiment, with the conditions of design.md "Migration Plan"; verify that it names the end condition, the metric and the three steps
- [ ] 5.3 Declare the flag `welcome-opening-film` with the description block of the flag policy (its `[ISSUE]` is that of 5.2) and the Experiment in state `draft` in `src/posthog/components/product-analytics.ts` (decision 2), and add both scopes to `docs/runbooks/frontend-error-tracking.md`; verify that the prod preview shows exactly these two new resources
- [ ] 5.4 (owner) Run the prod `pulumi up` from the Pulumi Cloud console; verify that PostHog shows the Experiment as a draft with the exposure event `welcome.opening.viewed`, the variants `beam` and `signal` and the metrics of decision 2, and that the next preview shows no change to either resource

## 6. specification: after the release

- [ ] 6.1 Move `welcome.film.selected` to "Removed events" and mark `welcome.opening.viewed` and `welcome.sound.played` `active` in `docs/analytics/event-catalog.md`, after 4.1 saw PostHog receive both; verify that the rows are on `main`
- [ ] 6.2 (owner) Open `https://liverty-music.app/welcome?film=beam` and `?film=signal` on a PC and on Android, turn the sound on and approve both films with their sounds; verify that the approval is recorded in design.md
