## Context

See proposal.md for the motivation. What shapes the approach:

- An opening film is drawn with WebGL2 as a pure function of the film clock (`opening-player.ts`, `opening-clock.ts`). The clock starts after the first picture, follows real time also on a slow device, and stands still while the film is paused, out of sight, in the background or without its drawing context.
- The film starts as soon as Welcome is shown. PostHog loads later, when the app is idle, so its answer cannot choose the film without delaying it.
- Every sound of the app goes through `AudioEngine`, which owns the one `AudioContext`, the volume and the mute of Sound Effects, and creates the context in the first tap. All its sounds are synthesized.
- Persistent PostHog settings live in cloud-provisioning's Pulumi program. The provider has `posthog.FeatureFlag` and `posthog.Experiment`.
- In November and December 2026, 3 to 13 people a week saw Welcome, the owner included. A comparison needs 512 visitors to confirm 20% against 30%, 1,423 for 26% and 3,200 for 24% (PostHog's calculator, 2026-12-30).

## Goals / Non-Goals

**Goals:** a comparison of Beam with Signal that is ready on the day the ads start; a sound that fits the picture on a phone too; no later start of the film.

**Non-Goals:**

- Comparing with Horizon, today's first film.
- Measuring the sound alone. Each variant is a film together with its sound; `welcome.sound.played` tells how many heard it.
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
| `welcome.opening.viewed` (new) | `film` (`beam`, `signal`), `$feature/welcome-opening-film` | the first picture of an assigned film is drawn (`drawn`), not under reduced motion |
| `welcome.sound.played` (new) | `film` (`beam`, `signal`) | the film first starts with its sound |
| `welcome.hero.viewed` (unchanged) | `film` (all six) | Screen 1 first comes into view |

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
- **Made once, then played as a clip.** Each sound is rendered into an `AudioBuffer` with an `OfflineAudioContext`. The film pauses, scrolls away and comes back at any moment, and a clip starts at any moment; nodes scheduled live would have to be rebuilt from the middle of the score each time.
- **Made when the visitor turns the sound on.** The code of a sound (about 4 kB compressed) loads only then, through `IOpeningSoundLoader`, as the film's code does through `IOpeningPlayerLoader`.
- **The picture goes on meanwhile.** Building the nodes and the noise takes the main thread, and rendering does not. The building is therefore cut into steps with a pause between them, the noise is made once and shared, and the three saws of the bass share one wave instead of 18.

| On a PC with the main thread slowed down four times (2027-01-01, median of 7, PC under load) | Files | Synthesis, first version | Synthesis, as built |
|---|---|---|---|
| Download | Beam 123 kB, Signal 99 kB | code only | code only |
| Ready after | 0.05 s and the download | 0.6 to 1.0 s | 0.4 to 0.7 s |
| Longest time the picture stands | 0.01 s | 0.3 to 0.7 s | 0.05 to 0.1 s |

Alternative: Ogg Opus files. They are ready sooner, but need the original recordings, a mixing script outside the app's toolchain, and rules of their own in the build, the publishing of assets and the precache.

### 6. The sound follows the film clock

`OpeningPlayer` reports two more moments to its owner: the clock runs from film time *t*, and the clock stands. Every start, pause, scroll, background and lost context already passes through these two points in the player (`update` and `stopLoop`), so the sound needs no rules of its own for them.

An `OpeningSound` class receives them. On "runs from *t*" it asks `AudioEngine` for the rendered sound from *t*; on "stands" it stops it. `AudioEngine`, which owns the `AudioContext`, starts the sound further in by the output latency the browser reports (`AudioContext.outputLatency`), so that *t* is what is heard. Chrome has the property since 102 and Safari since 18.4 (https://developer.mozilla.org/en-US/docs/Web/API/AudioContext/outputLatency#browser_compatibility; WebKit declares it without a condition in `Source/WebCore/Modules/webaudio/AudioContext.idl`; both read on 2026-12-31), so every supported browser has it and no fallback is needed; a reported 0 means no correction. `AudioEngine` gains one method, which plays a rendered buffer from an offset through the master gain; volume and mute therefore keep their single home.

Turning the sound on: the tap unlocks the context, the sound of this film is loaded and made while the picture goes on, then the film plays from its start with the sound. If that fails, the control returns to "off" and the reason is logged. A tap on the finished name plays the tap sound only when `countTap` accepts the tap, so the pause between two bursts (`TAP_PAUSE`) stays in one place.

The sound is never remembered. A browser would refuse it on the next visit until a tap, and the control would show a state that is not true.

### 7. The opening without tabs

`welcome-film-tabs` and its strings go. The controls at the bottom are the sound control, the pause control and the scroll control, in the size and state layers of the present icon buttons (Material 3 icon button, toggle; the toggle's name states whether the sound is on). The player no longer compiles the other films when idle (`compileWhenIdle`): nothing can switch to them.

No value on this screen comes from an RPC; the film is the app's own choice, and nothing is written on a server.

### 8. Release and approval

- **Preview:** none. Welcome has only a few visitors a week before the ads start, and `?film=` lets the owner check both films in production. No sign-in, payment or stored data is touched.
- **Approval before archive:** needed, because the change alters the UI and adds sound. The owner checks both films with their sounds in production, on a PC and on Android.

## Risks / Trade-offs

- [Few visitors turn the sound on, so the sound hardly affects the result] → `welcome.sound.played` shows the share; the result is read as film plus sound.
- [A slow phone needs longer to make the sound; no phone was measured] → the film goes on in silence until the sound is ready, and only a visitor who asks for the sound waits. The owner checks the wait on Android before the archive.
- [Bluetooth headphones can add 0.1 seconds and more] → the sound starts that much further in, so it matches the picture but loses its first moment, which can be the first burst of LIVE. Holding the film back instead would delay the picture the visitor asked for. A headset that reports less than its real delay stays out of step; no browser tells the app.
- [The ads bring fewer than 3,200 visitors in 8 weeks] → the end is fixed before the start. Without a clear difference the result is recorded as "no difference confirmed", and the owner chooses.
- [Nobody has heard the sounds on a phone's speaker] → the owner listens on Android before the archive. No iPhone is available; iOS stays unverified, and there the hardware mute switch silences the sound, as with all sounds of the app.
- [Launching the Experiment turns the flag on in PostHog, which Pulumi would see as drift] → the change that starts the Experiment sets `active: true` on the flag together with the state `running`.
- [A browser that clears its storage assigns the film again, and one person sees both] → the Experiment excludes people seen in both variants, which PostHog recommends for an even split; their share shows in the Experiment's exposure chart.
- [Returning visitors saw Horizon or the tabs before] → before the ads they are a handful, and test accounts are excluded.

## Migration Plan

1. specification: catalogue and policy, so that frontend's CI accepts the new events.
2. frontend: one release. From then on visitors see Beam or Signal and the exposure event is recorded. Rollback: the previous release; a stored assignment is ignored by it.
3. cloud-provisioning: the flag and the Experiment as a draft, after PostHog has received the new events. The owner first adds the scopes `feature_flag:write` and `experiment:write` to the management key and later runs the prod `pulumi up`.
4. specification: `welcome.film.selected` moves to "Removed events", and an issue takes over the rest:
   - **Start**, on the day the ads start: state `running` and flag `active: true`, and the owner's `pulumi up`. The flag's `KILL_DATE`, 90 days after its creation by the policy, is renewed then, with the start as the reason.
   - **End**, at 3,200 exposed visitors or 8 weeks after the start, whichever comes first. Results are not acted on earlier.
   - **After the end**, a change of its own: the winner for everyone; the assignment, the exposure event, the flag and the Experiment go; `?film=` stays.
