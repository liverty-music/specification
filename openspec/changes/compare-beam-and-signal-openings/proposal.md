## Why

Welcome opens with an opening film that builds the service name, and it always plays Horizon first. The owner's two favourites are Beam and Signal, and nobody knows which of them makes more visitors start using the app. Paid ads will soon bring the first visitors in number, so the comparison has to be ready before they arrive. Both films also gain a sound, which the owner chose on 2026-12-31.

The first release (frontend v1.220.2) played the film in silence at once and offered its sound behind a small icon. The owner judged on 2027-01-01 that most visitors never notice that icon. A browser allows sound only after a tap, so the opening now waits for one: it shows a picture that invites the tap, and the tap starts the film together with its sound.

## What Changes

- Welcome plays Beam or Signal instead of Horizon. The app assigns one of them to the device at random, half and half, and plays the same one on every later visit.
- `/welcome?film=<name>` plays any of the six films, for a look or a demo. Such a visit is not counted in the comparison.
- The film tabs are removed: a visitor who switches films no longer belongs to one of the two.
- Beam and Signal wait for a tap. Beam waits as a record with a champagne gold needle that almost touches it, Signal as a ring of light that tears now and then. After 4 seconds the words "Tap to play" and the way on to Screen 1 fade in.
- The tap plays the film with its sound: "Rhodes" for Beam, "Bass Cut" for Signal. The other four films play by themselves and have no sound.
- **The sound and pause controls go.** The opening shows its picture, the words and the arrow to Screen 1, and nothing else.
- **The page does not scroll while the film the visitor started plays**, about 3 seconds. Until now it always did. It scrolls on the waiting picture and once the name is complete.
- The opening changes into Screen 1 with the scroll instead of being covered by it: the visitor passes through the letters of Beam, and Signal shrinks to a line of light that opens as Screen 1. The demo's notification then comes up from below.
- The comparison is a PostHog Experiment. The measure that decides it is the share of visitors who saw a film and then tapped `[Get Started]`.
- Analytics events (`docs/analytics/event-catalog.md`): `welcome.opening.viewed` (who saw which film) and `welcome.sound.played` (who heard it) are new; `welcome.film.selected` ends with the tabs; `welcome.hero.viewed` and `onboarding.started` stay as they are. `welcome.opening.viewed` counts from the waiting picture on, so a visitor who never taps counts too.
- The feature flag policy allows an experiment on a screen that visitors see before they sign in, with the variant assigned on the device. Today it allows experiments only after sign-in, which would rule this one out.

The Experiment starts on the day the ads start, and ends at 3,200 visitors or after 8 weeks, whichever comes first. Both dates lie outside this change: an issue holds them (tasks.md 5.2), and removing the losing film's assignment is a change of its own.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `components/infrastructure/fan/web/route/welcome`: which film plays, the address that names a film, the waiting pictures, the tap and the sound of Beam and Signal, the controls without tabs, the hold of the page, the changes between the screens, and the events of the opening. The requirement for the sign-up and sign-in buttons loses wording about a hero of 95% height and an onboarding step, which the app no longer has.
- `components/infrastructure/fan/web/global/analytics`: events kept until the analytics SDK is ready are no longer lost when the visitor leaves while they are being sent. Its other rules already remove `?film=` from every event's address and apply the fan's analytics choice to the new events.
- `components/infrastructure/fan/web/global/bottom-sheet`: the exception for a browser without scroll-driven animations goes, because every supported browser has them.

`components/infrastructure/fan/web/global/sound-effects` keeps its requirements, which cover the new sounds.

## Impact

- **specification**: `docs/analytics/event-catalog.md`, `docs/analytics/feature-flag-policy.md`.
- **frontend**: `src/routes/welcome/` (opening, player, route; `welcome-film-tabs` removed), `src/services/audio-engine.ts` (plays a rendered sound from any moment), analytics events, storage key, locales, stories, E2E. Two sounds with a tap sound each, synthesized in the browser; their code, about 4 kB, loads while the opening waits.
- **cloud-provisioning**: the prod Pulumi stack gains the flag `welcome-opening-film` and its Experiment as a draft. The PostHog management key needs two more scopes.
- **backend**: none.
