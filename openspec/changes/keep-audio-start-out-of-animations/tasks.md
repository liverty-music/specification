# Tasks

## 1. frontend

- [ ] 1.1 With the owner's laptop quiet and on mains power, trace the Welcome route on the current build (the owner gives the go-ahead): the frames from the tap on 「アーティストをフォローする」 to the end of the entrance, with the time and cost of each `AudioContext` creation. Record the numbers in design.md.
- [ ] 1.2 `AudioEngine`: `holdCreation()`, no creation while muted (design.md decisions 2 and 4). Unit tests for each scenario of `global/sound-effects`; quote in the PR that they fail without the change and pass with it.
- [ ] 1.3 The first-tap listener at application start (decision 1), with a test of "First tap on a screen without sounds".
- [ ] 1.4 `ArtistBubbles` and `TutorialRig` take the hold (decision 2). Tests for each scenario of `route/discovery` "The first bubble field's entrance does not stop for sound" and `global/guide-moment` "The line on the LED wall does not stop for sound", run both ways as in 1.2.
- [ ] 1.5 Repeat the trace of 1.1 on the built change: no creation between the first ghost and the end of the entrance. Record both in design.md.
- [ ] 1.6 Release, and check in production with a read-only headless visit of the three routes of design.md "Context" that no `AudioContext` is created inside the entrance.
