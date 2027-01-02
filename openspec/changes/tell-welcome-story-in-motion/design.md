## Context

See proposal.md for the motivation. Where this starts from, on frontend `main` of 2027-01-02:

- `welcome-route` holds three screens in one scroll-snapping page: the opening (a WebGL film), `welcome-hero` (Screen 1) and the demo (Screen 2: `welcome-notification-demo`, then `welcome-demo-timetable`). An `IntersectionObserver` tells which one is seen; the other two are `inert`.
- The demo's timing is a chain of timers and `animationsFinished` calls in the route's view model. Nothing in it can be skipped, slowed or tested at a given moment.
- The agreed prototype is one HTML file without packages (`prototype/welcome-screens.html`; its script is readable in the page source). It is drawn for a 390×844 px phone, in Japanese only.

Words used below: a **story** is the timed sequence of one screen, a **step** one named part of it, and a **resting point** a moment at which a message stands whole.

## Goals / Non-Goals

**Goals:**

- The app shows what the prototype shows, at its pace, on every supported width and in both languages.
- A test can put a story at any moment and look at it, without waiting.
- No new package, and no cost to the first render: the stories load after the opening.

**Non-Goals:**

- The opening's films, their choice and their sound do not change. The stories are silent.
- Discovery changes only in the line of its first guide.
- The stories do not vary by arrival, and there is no experiment between variants.

## Decisions

### 1. One clock per story

Each story is one class that owns every animation of its screen: Web Animations for elements, plus draw functions for canvases that receive the story's time. All share one time, so the story can be moved to any moment, slowed, wound forward and finished. A step has a name, a start and a pace; the paces the owner set are one constant table.

The steps and when they start, in seconds, as settled in the prototype:

| Screen 1 | start | Screen 2 | start |
|---|---|---|---|
| three cards | 0.0 | 「アーティストをフォローするだけで」 | 0.0 |
| cards fill the screen | 1.4 | notifications arrive | 1.5 |
| the stroke | 2.8 | notifications stand | 2.4 |
| 「パトロールはもう終わり」 | 3.7 | they become cards | 2.6 |
| hero title | 6.3 | tapes are shot | 5.5 |
| a breath | 8.1 | the headline is read | 6.4 |
| 「あなたが 追う」 | 8.6 | the actions | 8.0 |
| 「Liverty Music が」 pushes in | 9.6 | | |
| 「あなたは 行く だけ」 | 11.0 | | |
| the button | 11.9 | | |

*Alternatives.* CSS animations with delays cannot be wound forward or slowed together. An animation package (GSAP, Motion) does what the 60 lines of the prototype's `Scene` do and adds weight to the first screen a visitor loads.

Two findings of the prototype the class must keep: an animation that is over is finished, not played, when the story is moved, because `play()` winds it back to its start; and a story held still runs at a rate of 0.0001, because an animation at rate 0 cannot be finished.

### 2. Handwriting from our own stroke data

The letters are real text in the brand typeface. Only the one or two letters the pen is on are canvases: a line as wide as the pen follows our stroke data and is cut out by the letter's own shape, then the real letter takes over. The data is a list of points per stroke: 2.7 kB compressed for the 63 characters of the prototype. The frontend's file holds the characters of the Japanese and English lines and nothing else; a unit test fails when a written line has a character without data.

*Alternatives.* Revealing each letter from left to right does not look written. KanjiVG has stroke order data, but its shapes do not match 851マカポップ, and its license (CC BY-SA) would bind the app's file.

### 3. The tapes are drawn with WebGL, and only they

The two printed tapes are bands in space that bend, turn and mirror the stage lights, drawn by one small shader on one canvas that exists while Screen 2 is attached. The streamers around them are a 2D canvas. The printed canvas lowers its resolution when the device draws late, by the rule the opening already has (`opening-resolution.ts`). Without WebGL, or after the browser takes the context away, two flat bands in CSS with the same words take the place of the canvas.

Before the actions come, the bottom edge of the screen is visible, so the tapes are shot from below it and hang past it.

### 4. Haze and blur in one still layer

One element between the timetable and the tapes carries the haze and `backdrop-filter: blur(2.5px)`, and starts below the lane names. Nothing under it moves once it is there, so the browser does not need to blur again on each frame. This was not measured: the prototype's environment has no GPU. If the Android check on the preview stutters, the blur moves to a `filter` on the rows of the timetable, which looks the same.

### 5. Actions are hidden from the eye, not from focus

Until their moment, the actions have `opacity: 0` and `pointer-events: none`, and stay in the focus order and the accessibility tree. `focusin` on one of them finishes the story. So a keyboard or a screen reader needs no rule of its own and no key handler, and the focused control is always visible. This is also the way to stop motion that runs longer than 5 seconds (WCAG 2.2 success criterion 2.2.2).

The texts a story ends with are in the document as whole lines from the start; the cards, notifications, letters and tapes of the story are `aria-hidden`.

*Alternative.* `visibility: hidden`, as in the prototype, takes the button away from assistive technology for 12 seconds.

### 6. One tap listener per screen

A capturing click listener on the screen decides what a tap is, before any card or button sees it. Until the last resting point every tap winds forward, at a rate that arrives after 240 ms; taps within 400 ms of the one before are swallowed; the actions take taps 400 ms after they came. The language choice is let through. The resting points, in order, and the wait that a tap adds at each:

| Screen | resting point | added wait | message stands in all |
|---|---|---|---|
| 1 | the screen full of cards, as the stroke starts | 0.4 s | 0.4 s |
| 1 | 「パトロールはもう終わり」, once its glow has cooled | 0.8 s | 1.33 s |
| 1 | the hero title | 0 | it stays |
| 1 | 「あなたが 追う」, as 「Liverty Music が」 is about to push | 0.5 s | 0.5 s |
| 1 | the button | 0 | it stays |
| 2 | 「アーティストをフォローするだけで」 with the notifications | 1.2 s | 1.40 s |
| 2 | the timetable before the tapes | 0.4 s | 0.4 s |
| 2 | both tapes with their words | 0 | they stay |
| 2 | the actions | 0 | they stay |

The spec governs what the visitor gets ("A message that leaves can be read after a tap"): its times are the least that the last column may be. The last column is the added wait plus the time the message stands at its own pace anyway; 1.33 s and 1.40 s were measured on the prototype. So a change of pace can change the added wait, but not the spec.

A wait applies only after a tap; a story nobody taps never waits.

### 7. Geometry follows the viewport

The prototype's fixed 390×844 px becomes a unit: lengths are multiples of the smaller of 1/390 of the width and 1/844 of the height, with a cap so that a large window does not show giant letters. Cards, notifications and lines are placed in that unit around the centre of the screen. The tapes' courses take their horizontal points from the real width, so that they cross a PC window from edge to edge, and their words stay centred. On a phone on its side the unit would push the brand typeface below its 22 px minimum; there the lines are set at 22 px and broken into fewer rows. The lines and the scroll button fit 740×320 px that way. The actions Screen 1 shows without preview data are taller, and stay reachable by scrolling ("Screen 1 can be read on a low screen", unchanged).

English lines are longer than Japanese ones: each language has its own line breaks and, where needed, its own size factor in the same table.

### 8. What the screens show, and where it comes from

| Value | Read from |
|---|---|
| concerts, dates, venues, lanes and artist names of the demo timetable | `ConcertService.ListByArtists` (`IConcertStore.listByArtists`), as today |
| artist name on a notification | the concert of the card it becomes |
| which action the opening offers | `IOnboardingService.isCompleted` and the device's follows (`FollowStore`): state the device owns, not a value of the server |

The notification's words are the ones `notification-mock-card` shows today.

The period is a pure function of the date rows, the number of rows that fit, and nothing else (spec "Screen 2 shows a period with a card in every lane"). It runs again when the window's height changes before the story starts, and not after.

Whether there is a Screen 2 is decided once, when the actions of Screen 1 come. Preview data that arrives later is dropped: `[Get Started]` is already there, and swapping it for the scroll button could catch a tap. It has the whole opening and 12 seconds to arrive; with reduced motion only the opening, so such a visitor on a slow connection may not see the demo.

### 9. Analytics

All three events are sent by `frontend`, and enter `docs/analytics/event-catalog.md` first.

| Event | When | Properties |
|---|---|---|
| `welcome.story.finished` | a story has played, with or without taps, until the actions of its screen come; once per screen and visit. Not when its end is shown at once (reduced motion) or the visitor scrolled past it | `screen`: `hero` or `demo`; `taps`: how many taps wound the story forward |
| `welcome.demo.viewed` | Screen 2 first comes into view on a visit | none |
| `welcome.opening.continued` | a guest takes an action of the opening | `to`: `timetable` or `sign_in` |

With `welcome.hero.viewed` and `onboarding.started`, which exist, they form the funnel the change is judged by: reached Screen 1, saw its end, reached Screen 2, saw its end, tapped `[Get Started]`. The guide's removal needs no event change, since Welcome's guide never sent one.

### 10. Who gets an action on the opening

The prototype's page said "a guest with follows on the device". The condition is narrower: onboarding is complete **and** the guest follows an artist. A guest who stopped after two follows has no timetable yet, and the app holds the Timetable tab for them until the onboarding progress is 100% (stories/complete-onboarding), so the button would contradict it. They continue as a first visitor does, with their follows kept.

## Risks / Trade-offs

- [A first visitor sees no button for up to 12 seconds and may leave] → A swipe leads on at any moment, a tap winds forward, and the funnel of decision 9 shows where visitors stop. The paces are one table, so a faster story is a small change.
- [Foil and blur may stutter on a mid-range Android phone] → Resolution drops before frames do (decision 3), the blur has a second form (decision 4), and the owner checks the preview on a real Android phone before promotion.
- [iPhones are checked only by CI's WebKit, since the owner has none] → The stories use only features both engines have; the flat tapes cover a WebGL failure.
- [Tests and scripts that walk through Welcome wait for its button] → They go through `e2e/support/welcome-screens.ts`, which finishes a story by focusing its action, as a keyboard user does. The production checks in `e2e/prod` and `e2e/smoke` change in the same pull request.
- [Stroke data for a new line is forgotten when a text changes] → The unit test of decision 2 fails; in the app the letter still appears whole at its turn.

## Migration Plan

1. `specification`: the catalog rows merge first, because frontend CI refuses an event the catalog does not list.
2. `frontend`: one pull request, merged without a release, then a **pre-release** to `preview.liverty-music.app`. The change reworks a main flow, and CI cannot judge motion, foil and blur on a real GPU, so it meets both conditions for a preview. The owner looks at it on an Android phone and a PC, and approves.
3. Promotion, then a read-only check in production.

Rollback is the previous release. Nothing is stored on the device or the server, so there is nothing to migrate back.
