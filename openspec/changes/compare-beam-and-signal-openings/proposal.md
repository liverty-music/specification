## Why

Welcome opens with an opening film that builds the service name, and it always plays Horizon first. The owner's two favourites are Beam and Signal, and nobody knows which of them makes more visitors start using the app. Paid ads will soon bring the first visitors in number, so the comparison has to be ready before they arrive. Both films also gain a sound, which the owner chose on 2026-12-31.

## What Changes

- Welcome plays Beam or Signal instead of Horizon. The app assigns one of them to the device at random, half and half, and plays the same one on every later visit.
- `/welcome?film=<name>` plays any of the six films, for a look or a demo. Such a visit is not counted in the comparison.
- The film tabs are removed: a visitor who switches films no longer belongs to one of the two.
- A sound control joins the pause control. The film opens silently, because browsers allow no sound before a tap; turning the sound on plays the film from its start with its sound. Beam's sound is "Rhodes", Signal's is "Bass Cut". The other four films have none.
- The comparison is a PostHog Experiment. The measure that decides it is the share of visitors who saw a film and then tapped `[Get Started]`.
- Analytics events (`docs/analytics/event-catalog.md`): `welcome.opening.viewed` (who saw which film) and `welcome.sound.played` (who heard it) are new; `welcome.film.selected` ends with the tabs; `welcome.hero.viewed` and `onboarding.started` stay as they are.
- The feature flag policy allows an experiment on a screen that visitors see before they sign in, with the variant assigned on the device. Today it allows experiments only after sign-in, which would rule this one out.

The Experiment starts on the day the ads start, and ends at 3,200 visitors or after 8 weeks, whichever comes first. Both dates lie outside this change: an issue holds them (tasks.md 5.2), and removing the losing film's assignment is a change of its own.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `components/infrastructure/fan/web/route/welcome`: which film plays, the address that names a film, the sound of Beam and Signal, the controls without tabs, and the events of the opening.
- `components/infrastructure/fan/web/global/sound-effects` (Purpose): no longer says that every sound is made in the browser, because the two film sounds are audio files. Its requirements are unchanged and cover the new sounds.

`components/infrastructure/fan/web/global/analytics` is unchanged: its rules already remove `?film=` from every event's address and apply the fan's analytics choice to the new events.

## Impact

- **specification**: `docs/analytics/event-catalog.md`, `docs/analytics/feature-flag-policy.md`.
- **frontend**: `src/routes/welcome/` (opening, player, route; `welcome-film-tabs` removed), `src/services/audio-engine.ts` (plays an audio file for the first time), analytics events, storage key, locales, stories, E2E, the build's file loaders. Two sounds with a tap sound each, about 220 kB in total, loaded only when a visitor turns the sound on.
- **cloud-provisioning**: the prod Pulumi stack gains the flag `welcome-opening-film` and its Experiment as a draft. The PostHog management key needs two more scopes.
- **backend**: none.
- `prepare-fan-web-for-public-launch`, in flight, changes two other requirements of the same Welcome spec; the deltas do not overlap.
