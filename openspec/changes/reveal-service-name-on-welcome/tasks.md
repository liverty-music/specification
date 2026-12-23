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

- [ ] 5.1 Name the opening in the Purpose of `openspec/specs/components/infrastructure/fan/web/route/welcome/spec.md` ("opens with the service name on a screen of its own, introduces the product, ..."); verify `openspec validate --specs --strict` passes
- [ ] 5.2 Mark `welcome.film.selected` and `welcome.hero.viewed` `active` in `docs/analytics/event-catalog.md`, after task 4.1 saw PostHog receive both; verify that both rows read `active` on `main`
