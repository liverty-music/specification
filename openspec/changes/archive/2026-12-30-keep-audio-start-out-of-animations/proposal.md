## Why

Creating an `AudioContext` stops the page until the audio device answers (214 ms measured on the owner's Windows Chrome, frontend#1430). The page creates it when the first sound is asked for or one second after the first bubble field is in place, so the stop can land inside an animation the fan is watching: a fan who taps 「アーティストをフォローする」 on Welcome gets it in the middle of the first bubble field's entrance, when the tutorial line plays its first note. frontend#1430 moved one such creation and changed no requirement, so nothing keeps the behaviour.

## What Changes

- The fan app prepares sound in the fan's first tap, on whatever screen it is, so later sounds have nothing to prepare.
- Nothing prepares sound while the first bubble field bleeds in or while a tutorial line is being written. What asked for it then is prepared right after.
- A fan with Sound Effects off has no sound prepared at all.
- A fan whose first tap falls inside the entrance hears no sound for that tap.

## Capabilities

### New Capabilities

- `components/infrastructure/fan/web/global/sound-effects`: when the fan app prepares sound.

### Modified Capabilities

- `components/infrastructure/fan/web/route/discovery`: the first bubble field's entrance does not stop for sound, and "Audio unlocked within a user gesture" says that preparing sound outside a gesture leaves it stopped.
- `components/infrastructure/fan/web/global/guide-moment`: the line on the LED wall does not stop for sound.

## Impact

- frontend only: `AudioEngine`, `ArtistBubbles`, `TutorialRig`, application start-up.
- No API, data or infrastructure change.
- No new analytics event: the change adds no screen and no fan action, and the entrance's longest frame is already reported.
- Not addressed: the longest frame of about 200 ms in a new browser profile, which has hardly any script in it.
