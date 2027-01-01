## Context

See proposal.md for the motivation. What shapes the approach:

- An opening film is drawn with WebGL2 as a pure function of the film clock (`opening-player.ts`, `opening-clock.ts`). The clock starts after the first picture, follows real time also on a slow device, and stands still while the film is out of sight, in the background or without its drawing context.
- The opening shows its film's picture as soon as Welcome is shown. PostHog loads later, when the app is idle, so its answer cannot choose the film without delaying it.
- For a visitor who is new to a site, a browser starts sound only after a tap, a click or a key (https://developer.mozilla.org/en-US/docs/Web/Media/Guides/Autoplay).
- Frontend supports only the latest Chrome and Safari (its `AGENTS.md`, "Supported browsers"). Both run CSS animations on a scroll: Chrome since 115, Safari since 26 (MDN browser-compat-data, read on 2027-01-01).
- Every sound of the app goes through `AudioEngine`, which owns the one `AudioContext`, the volume and the mute of Sound Effects, and creates the context in the first tap. All its sounds are synthesized.
- Persistent PostHog settings live in cloud-provisioning's Pulumi program. The provider has `posthog.FeatureFlag` and `posthog.Experiment`.
- In November and December 2026, 3 to 13 people a week saw Welcome, the owner included. A comparison needs 512 visitors to confirm 20% against 30%, 1,423 for 26% and 3,200 for 24% (PostHog's calculator, 2026-12-30).

## Goals / Non-Goals

**Goals:** a comparison of Beam with Signal that is ready on the day the ads start; a sound that fits the picture on a phone too and that most visitors hear; changes between the screens that belong to the films.

**Non-Goals:**

- Comparing with Horizon, today's first film.
- Measuring the sound, the waiting picture or the change into Screen 1 alone. Each variant is a film together with all three; `welcome.sound.played` tells how many heard it.
- Starting, ending and evaluating the Experiment (Migration Plan).
- Sounds for the other four films.

## Decisions

### 1. The app assigns the film, not PostHog

A new `OpeningFilmChoice` service decides once per visit, before the player starts:

1. The address names one of the six films: play it, touch no storage, not counted.
2. The device holds an assignment (`StorageKeys.welcomeOpeningFilm`, `beam` or `signal`, through `src/adapter/storage/`): play it.
3. Otherwise pick `beam` or `signal` with equal probability, store it, play it. A value that is neither counts as none.

The service also holds the assignment in memory. Where the browser refuses to store it (a private window), the guest would otherwise get the other film on coming back to Welcome in the same visit, and one person would count for both films.

It returns the film and whether it was assigned; only an assigned film is counted. The route reads `film` from the router's `queryParams`.

Alternative: `posthog.getFeatureFlag`. The film would wait for the SDK and its request, or start with a default and change. Bootstrapping a flag needs a server that renders the page, which Welcome does not have.

The assignment belongs to the device, not to the person: someone who opens Welcome on two devices before signing up counts as two visitors. Signing out does not clear it.

### 2. The Experiment counts the app's own exposure event

PostHog describes this set-up in "How to run Experiments without Feature Flags" (https://posthog.com/docs/experiments/running-experiments-without-feature-flags, read on 2026-12-31): the exposure event carries `$feature/<flag key>` with the variant; metric events need nothing.

| Item | Value |
|---|---|
| Flag key | `welcome-opening-film` |
| Variants | `beam` (first, so the baseline) and `signal`, 50% each |
| Exposure event | `welcome.opening.viewed`; test accounts and people seen in both variants excluded |
| Primary metric | funnel: exposure, then `onboarding.started` |
| Secondary metrics | funnel to `welcome.hero.viewed`; funnel to `welcome.sound.played` |

- **The property on the exposure event wins.** Once the Experiment runs, the SDK evaluates the flag by itself and adds PostHog's own variant as `$feature/welcome-opening-film` to every event that does not set it. PostHog's page states that a value passed to `capture` takes precedence. On all other events that property is meaningless here: break results down by `film`, never by `$feature/welcome-opening-film`. The event catalogue says so.
- **Variant names.** PostHog's page allows any names and takes the first variant as the baseline when none is called `control`. The provider's field description still asks for a variant called `control`. PostHog's source asks for `control` only in experiments of its web editor (`_assert_web_experiment_has_control` in `experiment_service.py`, read on 2026-12-31). If the provider or the API refuses the names, the variant for Beam is called `control`, and the app maps `beam` to it in the one place that sets the property.
- **The flag is never read by the app.** It exists because an Experiment needs one.
- **By hand: the scopes of the management key.** Pulumi creates the flag and the Experiment with the personal API key `pulumi-posthog-management-<YYYYMMDD>`, which lacks `feature_flag:write` and `experiment:write`. The owner adds them in PostHog's settings, because the API refuses API keys here: `PersonalApiKeySelfAccessPermission` in PostHog's `posthog/api/personal_api_key.py` lets a personal API key only retrieve itself (read on 2026-12-31). The key's value stays the same, so ESC needs no change (cloud-provisioning `docs/runbooks/posthog-bigquery-export.md`).

### 3. The analytics events

All are sent by frontend, at most once per visit to the page, and follow the fan's analytics choice.

| Event | Properties | Sent when |
|---|---|---|
| `welcome.opening.viewed` (new) | `film` (`beam`, `signal`), `$feature/welcome-opening-film` | the first picture of the opening with an assigned film is drawn (`drawn`): the waiting picture; not under reduced motion |
| `welcome.sound.played` (new) | `film` (`beam`, `signal`) | the film first starts with its sound |
| `welcome.hero.viewed` (unchanged) | `film` (all six) | Screen 1 first comes into view |

**The count begins with the waiting picture**, not with the tap. The variants differ from that picture on, and a visitor who leaves without a tap is a result of the variant. Nearly every visitor who taps hears the sound, so `welcome.sound.played` also shows how many tap; only those with Sound Effects off, or on a device that cannot make the sound, are missing. No further event is needed.

`welcome.film.selected` ends. Its catalogue row moves to "Removed events" only after the release without it: frontend's CI fails on a constant the catalogue does not list.

**Leaving the page sends the events still kept.** `AnalyticsService` keeps the events captured before the SDK is ready and then sends them in idle moments of the browser. A film that draws leaves few idle moments on a slow device: on production v1.220.0, on a PC without a GPU, a visit that ended two seconds after the sound began sent neither `welcome.opening.viewed` nor `welcome.sound.played`, so it was missing from the count. Beam and Signal cost a different amount of drawing, so the loss could favour one of them. Once the SDK is ready, the service therefore sends what is left when the page is hidden or left (`visibilitychange`, `pagehide`). On hiding, these events skip the SDK's batch, because a phone can end a hidden page before the batch is due. With the fix (v1.220.2), the same visit to production sent both events and `$pageleave` as the page was left, and PostHog received them (2027-01-01).

`$feature/welcome-opening-film` breaks the catalogue's snake_case rule for property keys. PostHog fixes that name, so the catalogue's naming rule gets this one exception: `$feature/<flag key>` on an experiment's exposure event.

### 4. The policy allows device-assigned experiments before sign-in

`feature-flag-policy.md` lets a significant experiment be evaluated only after `posthog.identify()`, to stop a person's variant from changing at that moment. A variant assigned and kept on the device cannot change there. The policy therefore gains this second way for screens seen before sign-in: assign on the device, keep it there, send the exposure event from the app, never read the flag.

The policy names an OpenSpec capability `feature-flag-management`, and the event catalogue one called `product-analytics`; neither exists. The policy becomes its own authority, and the catalogue refers to `components/infrastructure/fan/web/global/analytics`.

### 5. The sounds are synthesized in the browser

Like every other sound of the app, the two sounds are made from Web Audio nodes: oscillators, noise, filters and envelopes. The owner compared them with mixes of recordings by ear, film beside film, and chose synthesis for both on 2027-01-01, knowing that files are ready sooner (table below). The same day they heard the finished sounds beside that version and approved both for the release.

- **What they follow.** Bass Cut sounds only while Signal's picture tears (from 0.06 s with LIVE, 0.44 s with LIBERTY, 1.08 to 1.90 s while the words meet, 1.92 s when LIVERTY stands) and opens as MUSIC appears. Rhodes scratches while Beam's record turns (0.03, 0.74 and 1.38 s), then plays a low note at 1.84 s as LIVERTY settles and the upper chord at 2.17 s as the light writes MUSIC.
- **Where the values come from.** Pitches, overtones and levels were measured on the recordings the first mixes used (Freesound 236932, 401010, 117511 and 556722, all CC0 1.0). No recording is part of the app or of the repository.
- **Bass Cut on a phone.** Without the range below 400 Hz, which a phone's speaker hardly plays, the bass alone loses about 10 dB. Overtones of the same bass bring the loss to 4 dB.
- **Loudness.** Both film sounds are at -18 LUFS and both tap sounds at -22 LUFS, so that neither film of the comparison is the louder one.
- **Made once, then played as a clip.** Each sound is rendered into an `AudioBuffer` with an `OfflineAudioContext`. The film stands still and goes on at any moment, for example when the browser goes to the background, and a clip starts at any moment; nodes scheduled live would have to be rebuilt from the middle of the score each time.
- **Made while the opening waits.** The code of a sound (about 4 kB compressed) loads once the waiting picture is drawn, through `IOpeningSoundLoader`, as the film's code does through `IOpeningPlayerLoader`. Rendering offline needs no tap; only playing does. A visitor who taps sooner than that waits for at most 1 second (decision 8).
- **The picture goes on meanwhile.** Building the nodes and the noise takes the main thread, and rendering does not. The building is therefore cut into steps with a pause between them, the noise is made once and shared, and the three saws of the bass share one wave instead of 18.

| On a PC with the main thread slowed down four times (2027-01-01, median of 7, PC under load) | Files | Synthesis, first version | Synthesis, as built |
|---|---|---|---|
| Download | Beam 123 kB, Signal 99 kB | code only | code only |
| Ready after | 0.05 s and the download | 0.6 to 1.0 s | 0.4 to 0.7 s |
| Longest time the picture stands | 0.01 s | 0.3 to 0.7 s | 0.05 to 0.1 s |

Alternative: Ogg Opus files. They are ready sooner, but need the original recordings, a mixing script outside the app's toolchain, and rules of their own in the build, the publishing of assets and the precache.

### 6. The sound follows the film clock

`OpeningPlayer` reports two more moments to its owner: the clock runs from film time *t*, and the clock stands. Every start, scroll, background and lost context already passes through these two points in the player (`update` and `stopLoop`), so the sound needs no rules of its own for them.

An `OpeningSound` class receives them. On "runs from *t*" it asks `AudioEngine` for the rendered sound from *t*; on "stands" it stops it. `AudioEngine`, which owns the `AudioContext`, starts the sound further in by the output latency the browser reports (`AudioContext.outputLatency`), so that *t* is what is heard. Chrome has the property since 102 and Safari since 18.4 (https://developer.mozilla.org/en-US/docs/Web/API/AudioContext/outputLatency#browser_compatibility; WebKit declares it without a condition in `Source/WebCore/Modules/webaudio/AudioContext.idl`; both read on 2026-12-31), so every supported browser has it and no fallback is needed; a reported 0 means no correction. `AudioEngine` gains one method, which plays a rendered buffer from an offset through the master gain; volume and mute therefore keep their single home.

The tap on the waiting picture unlocks the context and starts the film with its sound. A sound that is ready later joins through the same "runs from *t*". If it cannot be made, the film plays in silence and the reason is logged. A tap on the finished name plays the tap sound only when `countTap` accepts the tap, so the pause between two bursts (`TAP_PAUSE`) stays in one place.

There is no switch for the sound on the opening: the visitor's own tap starts it, it lasts a few seconds, and the volume of the device and Sound Effects in Settings govern it. On 2027-01-01 the owner asked to remove the sound and pause controls, because they stand in the way of the picture.

### 7. The opening without tabs

`welcome-film-tabs` and its strings go. Besides the waiting picture, which is itself a button (decision 8), the scroll control is the only control, in the size and state layers of the present icon buttons. The player no longer compiles the other films when idle (`compileWhenIdle`): nothing can switch to them.

No value on this screen comes from an RPC; the film is the app's own choice, and nothing is written on a server.

### 8. The opening waits for a tap

The owner chose the two waiting pictures, the words and both changes between the screens from samples on 2027-01-01. `prototype/index.html` is the last sample; its values are the reference for the pictures and the changes.

| | Beam | Signal |
|---|---|---|
| Waiting picture | the record of the film, turning; a champagne gold needle sinks for 1.1 s, almost touches it and rises again, every 3.4 s | a ring of magenta and lime light that tears every 2.7 s |
| After the tap | film and sound at once | film and sound after 0.3 s, when the ripple of the tap no longer lies behind LIVE |
| "Tap to play" | below the record | inside the ring |

- **One player, one canvas.** The waiting picture is one more scene of the film's player. It shares the WebGL context, the resolution, the rest out of sight and the handling of a lost context with the film, and for 0.5 s after the tap it is added over the film's first pictures. The sample uses a second canvas; in the app that would be a second context to lose.
- **States.** The opening is in one of four: *waiting*, *playing* (from the tap), *complete*, *standing in* (text). Controls, words, the hold of the page and the sound follow from the state alone. Reduced motion and the four films without a sound never enter *waiting*.
- **A real button** covers the waiting picture, so a click, a tap and a key start the film, and a swipe does not. Its name begins with the visible words, as WCAG 2.5.3 Label in Name asks. It goes with the tap; the focus then stays at the opening, so that the next Tab reaches the scroll control.
- **"Tap to play" in English for everyone.** It reads as part of the picture, and the owner wanted words of this kind. "Tap here" would say where and not what happens.
- **No pause control.** WCAG 2.2.2 asks for "a mechanism for the user to pause, stop, or hide" a movement that starts by itself, lasts more than 5 seconds and stands beside other content (https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide.html, read on 2027-01-01). The film itself starts with the visitor's tap and builds the name in about 3 seconds. The waiting picture and the slow movement of the finished name do last, and the words and the scroll control stand beside them. For both, the scroll control is the mechanism that hides: one press takes the picture off the screen, and it then stands still. It works by keyboard too, and scrolling does the same from the first moment. Until the words appear the picture is alone on the screen, where W3C asks for no mechanism. Reduced motion shows a still picture. That a control which leads on may count as the one that hides is our reading; W3C's page has no example of it.
- **The name as text comes only after 1 second.** Until now it stood from the first moment until the film was drawn. Before a picture without the name it would flash up and vanish. The text stays in the page for assistive technology.

Alternatives: playing in silence at once and offering the sound (the first release; the owner expects most visitors to overlook the control); starting in silence after 4 seconds without a tap (the visitor misses the sound for good, and the picture that invites the tap is gone).

### 9. The page holds still while the visitor's film plays

Scrolling away during the 3 seconds loses the name the film builds, and the visitor asked for the film. The scroller gets `overflow: hidden` in the state *playing* and is taken back to its start: a scroll the browser had already begun can still land after the tap. In the sample that moved the opening out of sight, the film stood still there, and the page stayed held for good.

Nielsen Norman Group advises against taking over the scroll (https://www.nngroup.com/articles/scrolljacking-101/). The hold therefore never applies to a visitor who has not tapped, and the complete name and a lost film end it.

### 10. The screens change into each other with the scroll

Until now Screen 1 slid over a fixed picture that dimmed. Now the opening and Screen 1 lie in one layer that sticks to the viewport. Two empty snap points give them their places in the scroll, and CSS animations on the view timeline of the second point (`animation-timeline`) move the layers. The demo stays an ordinary section behind them: as it scrolls in, Screen 1 draws back and the notification tilts up.

- **Beam, "through the letters":** the picture is multiplied over light, so the white letters become windows; it grows towards the I of MUSIC until that letter fills the screen, and the light gives way to Screen 1.
  The waiting record has no letters: it grows the same way until its grooves fill the screen, and they fade into Screen 1 without the light.
- **Signal, "one line":** the picture shrinks to a line of light, which opens as Screen 1.
- **Everything else fades:** the other four films, a still picture and the name as text. This is the default, and the two others replace it.
- **No code runs per scroll step.** `setScrolled` of the player and its shader value go; CSS is the only home of the changes.
- **Screens that are not in view are `inert`**, because all three are in the viewport for the browser. What counts as seen follows the snap points: `welcome.hero.viewed`, the start of the demo, and the rest of the film and its sound once Screen 1 has taken the opening's place.
- **The focus goes along.** An `inert` screen loses the focus, and the next Tab would start at the top of the page. Where the focus was in the screen left behind, it moves to the screen that comes.
- **A control glides the page in 1.3 seconds** (`src/lib/dom/glide.ts`): the scroll control and the button that leads to the demo. The browser's own smooth scroll took about half a second in Chromium, too short to see one screen change into the other. A wheel or a finger takes over at once, and under reduced motion the page jumps.
- **Screen 1 comes before the opening in the document**, so that the opening paints over it without a `z-index`, which frontend's stylesheets do not use. Assistive technology meets only the screen in view, so it still reads the opening first.
- **The demo's content comes ahead of its section.** With the section alone, the screen was empty between the moment Screen 1 had gone and the moment the notification came in.
- **The page shows no scrollbar.** Holding the page would take the bar away and change the width of the picture at the tap.
- **A low screen:** Screen 1 scrolls inside its layer when its content is taller than the viewport, so its buttons stay within reach.

No fallback for browsers without `animation-timeline`: no supported one lacks it. Alternative: the View Transitions API. It plays a change once at its own pace; here the visitor's finger sets the pace and can turn back.

### 11. Release and approval

- **Preview:** none, by the owner's decision of 2027-01-01. Nobody but the owner and one tester visits Welcome before the ads start.
- **Approval before archive:** needed, because the change alters the UI and its smoothness, its touch handling and its sound show only on a real phone. The owner checks both films in production, on a PC and on Android; `?film=beam` and `?film=signal` name them. What is not right is fixed in a further release before the Experiment starts. The owner approved both films as released in frontend v1.223.0 on 2027-01-01.
- The first release (v1.220.2 to now) stays in production until this one replaces it. It shares the stored assignment and the events, so nothing has to be migrated.

## Risks / Trade-offs

- [Visitors do not understand that they should tap] → after 4 seconds the words and the way on appear, and scrolling works from the first moment. `welcome.sound.played` over `welcome.opening.viewed` shows the share that taps, per film.
- [Sound surprises a visitor in a quiet place] → nothing sounds without a tap, "Tap to play" announces playback, and the sound lasts a few seconds. A visitor who taps within the first 4 seconds has not read the words; the owner accepts this.
- [Holding the page annoys visitors who want to move on] → it lasts about 3 seconds, and only after the visitor's own tap.
- [A slow phone needs longer to make the sound; no phone was measured] → it is made while the opening waits, and the film waits for it at most 1 second. The owner checks on Android before the archive.
- [The waiting needle costs more drawing than the ring: about 1.8 times as long per picture in software rendering, measured on an earlier needle on 2027-01-01] → the picture lowers its resolution as the films do (`OpeningResolution`). The owner checks it on Android before the archive.
- [Beam's finished name is enlarged 26 times on its way to Screen 1, which no phone was measured with] → only `transform` and `opacity` change on large layers, and the film stands still while the page scrolls. The owner checks it on Android before the archive.
- [Bluetooth headphones can add 0.1 seconds and more] → the sound starts that much further in, so it matches the picture but loses its first moment, which can be the first burst of LIVE. Holding the film back instead would delay the answer to the tap. A headset that reports less than its real delay stays out of step; no browser tells the app.
- [The ads bring fewer than 3,200 visitors in 8 weeks] → the end is fixed before the start. Without a clear difference the result is recorded as "no difference confirmed", and the owner chooses.
- [Nobody has heard the sounds on a phone's speaker] → the owner listens on Android before the archive. No iPhone is available; iOS stays unverified, and there the hardware mute switch silences the sound, as with all sounds of the app.
- [Launching the Experiment turns the flag on in PostHog, which Pulumi would see as drift] → the change that starts the Experiment sets `active: true` on the flag together with the state `running`.
- [A browser that clears its storage assigns the film again, and one person sees both] → the Experiment excludes people seen in both variants, which PostHog recommends for an even split; their share shows in the Experiment's exposure chart.
- [Returning visitors saw Horizon or the tabs before] → before the ads they are a handful, and test accounts are excluded.

## Migration Plan

1. specification: catalogue and policy, so that frontend's CI accepts the new events.
2. frontend: one release. From then on visitors see Beam or Signal and the exposure event is recorded. Rollback: the previous release; a stored assignment is ignored by it. (Done on 2027-01-01.)
3. cloud-provisioning: the flag and the Experiment as a draft, after PostHog has received the new events. The owner first adds the scopes `feature_flag:write` and `experiment:write` to the management key and later runs the prod `pulumi up`.
4. frontend: a second release with the waiting pictures (decision 11). It must be in production before the Experiment starts: the two releases are different experiences, and an Experiment counts only from its start. Rollback: the previous release.
5. specification: `welcome.film.selected` moves to "Removed events", and an issue takes over the rest:
   - **Start**, on the day the ads start: state `running` and flag `active: true`, and the owner's `pulumi up`. The flag's `KILL_DATE`, 90 days after its creation by the policy, is renewed then, with the start as the reason.
   - **End**, at 3,200 exposed visitors or 8 weeks after the start, whichever comes first. Results are not acted on earlier.
   - **After the end**, a change of its own: the winner for everyone; the assignment, the exposure event, the flag and the Experiment go; `?film=` stays.
