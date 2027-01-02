## 1. specification: event catalog

- [ ] 1.1 Add `welcome.story.finished`, `welcome.demo.viewed` and `welcome.opening.continued` to `docs/analytics/event-catalog.md` with the moments and properties of design.md decision 9, including when `welcome.story.finished` is not sent (spec requirement "The story is reported"); done when the pull request is merged, so that frontend CI accepts the names

## 2. frontend: the story's clock and its handwriting

- [ ] 2.1 Add the story clock (design.md decision 1): steps with paces, resting points with waits, move, wind forward, hold, finish, rest out of sight; verify unit tests for route/welcome "A slow device", "How long a message stands", "Back to the opening" and "Another app", and that finishing during a wait works
- [ ] 2.2 Add the stroke data for the Japanese and English lines and the handwriting component (decision 2); verify unit tests for "A letter is written" and "The brand typeface has not arrived", a test that fails when a written line has a character without data, and the scenarios "Texts in the brand typeface" and "First visit to Welcome" of global/design-tokens

## 3. frontend: Screen 1

- [ ] 3.1 Rebuild `welcome-hero` as the story of Screen 1 in Japanese and English, with the cards, the stroke, the written lines, the two value lines and the button at its end, and the inline actions without preview data; verify stories for "The story of Screen 1", "English", "No button while the story plays" and the scenarios of "Hero Screen Scroll Affordance" and "No scroll affordance without the demo", each compared with the prototype at every resting point
- [ ] 3.2 Move the language choice to the top trailing corner and start the story again on a switch while it plays; verify the scenarios of "Welcome Page Language Switcher" and one test for each half of its rule (during and after the story)

## 4. frontend: Screen 2

- [ ] 4.1 Choose the period of the demo timetable (decision 8) and remove the 30-concert limit; verify unit tests for "The fullest period", "Never every lane", "Too few artists with concerts" and "The concerts arrive late"
- [ ] 4.2 Build the full-screen timetable and the notifications that become its cards, in place of `welcome-notification-demo`; verify stories for "Three lanes", "A lane without a card", "A swipe on the timetable" and "Timetable shown as a composed frame"
- [ ] 4.3 Draw the two tapes with WebGL and the streamers, the haze and the blur (decisions 3 and 4); verify browser specs for "The timetable steps back", "A card under the haze" and "A browser that cannot draw foil", a lost context included
- [ ] 4.4 Let the actions rise at the end, with `[Log In]` and the "can't sign in" link as text buttons; verify stories for "The story of Screen 2", "The actions of Screen 2 arrive", "Link below Log In" and "Card opens the real detail view"

## 5. frontend: what holds for both screens

- [ ] 5.1 Add the tap listener (decision 6); verify browser specs for "Taps through Screen 1", "Taps through Screen 2", "Five quick taps" and "Tapping as the button comes"
- [ ] 5.2 Add focus, assistive technology, scrolling and reduced motion (decision 5); verify tests for "A screen reader", "Tab during the story", "A swipe during the story of Screen 1", "Reduced motion" and "The setting changes during the story"
- [ ] 5.3 Lay the stories out in the viewport's unit (decision 7); verify "A small phone", "A phone on its side during the story" and "A PC" in both languages, and "A phone on its side" of "Screen 1 can be read on a low screen", with a check at every resting point that no text leaves the viewport, and look at 320×568, 390×844, 740×320 and 1280×800 px rendered
- [ ] 5.4 Measure both stories with the opening's flash meter; verify "Both stories stay within the limit"

## 6. frontend: the opening, Discovery and what goes away

- [ ] 6.1 Add the opening's actions (decision 10); verify tests for "A guest comes back", "A fan who signed out", "A first visitor", "A guest who stopped halfway", "Hidden while the film plays" and "First sight of Welcome"
- [ ] 6.2 Show the tier list line in Discovery's first guide and remove it from Welcome; verify route/discovery "A friend from a shared tier list opens Discovery" and "A visitor from a shared Timetable image", and route/welcome "The same for every visitor"
- [ ] 6.3 Remove Welcome's guide, the old demo components, their texts and their `@spec` tests; verify that no source, story or catalog names them, and that the scenarios of global/guide-moment still pass
- [ ] 6.4 Send the three events; verify tests for every scenario of "The story is reported", and that `taps` counts only taps that wound the story forward

## 7. frontend: the whole walk, then production

- [ ] 7.1 Update the E2E specs and the helpers that walk through Welcome (`e2e/support/welcome-screens.ts`, `e2e/prod/onboarding.ts`, `e2e/smoke/post-deploy.spec.ts`, the auth capture script), and add a Playwright walk from the opening to Discovery on a local build, once by waiting, once by tapping and once by keyboard; verify it passes, and look at its screenshots at phone and PC size
- [ ] 7.2 Merge the pull request and publish a pre-release; verify that `https://preview.liverty-music.app/welcome` serves it, and walk Welcome there with Playwright in Japanese and in English
- [ ] 7.3 Owner only: look at Welcome on `https://preview.liverty-music.app/welcome` on an Android phone and a PC (pace, smoothness of the foil and the blur, tapping through both screens, the opening after a sign-out), and approve the promotion
- [ ] 7.4 Promote the release; verify in production that Welcome plays to `[Get Started]` at the new release version, and that PostHog has received `welcome.story.finished` for both screens and `welcome.demo.viewed`

## 8. specification: the story map

- [ ] 8.1 Describe the new Welcome in `docs/fan-story-map.md` ("知る (Welcome)", the map's Welcome step and the row "Welcome demo guide" of "Interruptions"); done when the page names no removed guide or line and links to the requirements that replaced them
