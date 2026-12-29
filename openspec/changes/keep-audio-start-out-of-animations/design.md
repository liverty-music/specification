## Context

Every sound of the fan app goes through one `AudioContext`, the browser's Web Audio object. "Preparing sound" in this change's specs means creating it. `AudioEngine.ensureContext` creates it, and Chrome stops the main thread until the audio device answers (214 ms on a Windows Chrome that had played no sound, frontend#1430). It has two callers: `prepare()` (one second after the first bubble field is in place, and on entering `timetable-pick`) and `unlock()` (every tap that makes a sound, and `canSpeak()`, which the tutorial's notes call outside a tap).

When the context was created in production, by headless Chromium on 2026-12-29 (order only, not cost; a new guest each time, real taps only counted as user activation):

| Visit | Created by | After the first ghost bubble |
|---|---|---|
| `/discovery` opened directly, no tap | `prepare()` | 2.5 s |
| Welcome, tap 「アーティストをフォローする」 | `playTutorialNote` | 0.8 s, inside the entrance |
| the same with Sound Effects off | `prepare()` | 2.6 s |

The entrance lasts 1.8 s from the first ghost. The second row is the defect. The third shows that a muted fan pays for a sound they will never hear.

Other places that create it during an animation, from the code. The last column names the part of this change that stops each one: **first tap** is decision 1 (the context is created in the fan's first tap on the app, so it already exists later), **hold** is decision 2 (nothing is created while a named animation runs).

| Place | When | Covered by |
|---|---|---|
| tap on a bubble during the entrance | `unlock()` | hold |
| a tutorial note on any screen | `canSpeak()`, mid-line | first tap, hold |
| `prepare()` timer on Discovery | can fall while the line on the LED wall is written | hold |
| `stage-setup-guide` 「次へ」 | `unlock()` as the light flares | first tap (the guide is opened by a tap) |
| `celebration-overlay` | `unlock()` as the confetti starts, only after a tap | first tap |
| tap on Welcome while the opening film plays | the first tap | not covered, see Risks |

## Goals / Non-Goals

**Goals:** no preparation of sound while the first bubble field bleeds in or a tutorial line is written; the Welcome route keeps its notes.

**Non-Goals:** the 200 ms frame with hardly any script in a new profile (the first preparation of drawing is suspected, not proven, and this change does not claim to remove it); a bound on the longest frame; a later start of PostHog.

## Decisions

### 1. Sound is prepared in the first tap

A capture-phase `click` listener, set at application start, calls `unlock()` while there is no context and Sound Effects are on. A tap's handler runs before the motion it starts, so the wait delays the response once instead of stopping a motion. `click`, not `pointerdown`: a scroll starts with `pointerdown`.

This removes the cause: today the creation is triggered by the first sound, which is usually in the middle of an animation.

Alternative: call `unlock()` only in Welcome's 「アーティストをフォローする」. It covers one route and leaves every other first sound that is not a tap (the swap tile's guide moment, the guides of other screens).

### 2. A hold on creation

`AudioEngine` gets `holdCreation()`, which returns its release. While held, no context is created; a creation asked for in that time happens at the last release. `ArtistBubbles` holds while the first field's bubbles are entering and releases also when the field is paused or detached; `TutorialRig` holds from the start of a line until the whole line is shown or it stops. Both end by themselves, so no time ceiling is needed.

Preparing outside a gesture (the timer, a release) creates a context that stays suspended; only a tap resumes it. The living scenario "Audio unlocked within a user gesture" is reworded to say this, since "no AudioContext SHALL be forcibly started" reads as if creating one were forbidden.

The existing timer (one second after the first field) stays for the fan who has not tapped, so that the first tap after it pays nothing.

### 3. A tap during the entrance is silent

When the first tap of a visit falls inside the entrance, the tap follows the artist and bursts the bubble without its sound. The alternative is the sound with a 0.2 s stop of the entrance. The owner chose silence on 2026-12-29: artists can only be tapped late in the entrance, so such a tap is rare.

### 4. Sound Effects off creates nothing

`ensureContext` does nothing while muted. The first tap after Sound Effects are turned on creates it.

### 5. Release

No preview: a bug fix releases directly, and the preview hostname would not show the cost better than the owner's Chrome does before the release. No approval before archive: no screen changes, no stored data, payments or sign-in.

## Risks / Trade-offs

- The first tap on the app answers about 0.2 s later → once per page load, and no tap after it waits.
- A first tap on Welcome while the opening film plays stops the film for that moment → accepted; the fan is acting on the page, and the film goes on.
- A context that runs from the first tap keeps the audio output open on screens without sound → any tap on a bubble does this today; effect on other audio on iOS is not verified (the owner has no iPhone).
- Safari may not resume a context outside a tap. A tap made while creation is held (decision 2) therefore leaves the context suspended there: the notes and the landing tone stay silent until the fan's next tap that makes a sound, which resumes it. Accepted: resuming inside the held tap would need the context created in it, the stop this change removes. Not verified on a device (the owner has no iPhone).
- The cost of a context created inside a tap, with the context running, was not measured → measured before and after on the owner's laptop (tasks 1.1 and 1.5).
