## ADDED Requirements

### Requirement: Follow CTA at the limit

When the fan already follows as many artists as their plan allows, tapping 「Follow」 in the concert sheet SHALL NOT follow the artist and SHALL open the follow-limit sheet for that artist; when the server refuses the follow because the fan is at the limit, the button SHALL read 「Follow」 again and the same sheet SHALL open; when the server refuses it because the fan has newly followed 50 artists today, the button SHALL read 「Follow」 again and a snack SHALL say 「今日フォローできるのは50組までです。明日またお試しください。」

#### Scenario: Fan at the limit taps Follow

- **WHEN** a LIVE HOUSE fan who follows 30 artists taps 「Follow」 in the concert sheet
- **THEN** the button still reads 「Follow」 and the follow-limit sheet opens

#### Scenario: Daily cap reached

- **WHEN** the server refuses the follow because the fan has newly followed 50 artists today
- **THEN** the button reads 「Follow」 again and the daily-cap snack is shown

### Requirement: A sheet opens at its full height

When a sheet opens, it SHALL show its whole body as soon as it is shown: the position it opens at SHALL NOT be reached by an animated scroll, which can stop short and leave the sheet cut off. A swipe down on an open dismissable sheet SHALL close it, so that no unseen sheet stays over the page and takes the next tap.

#### Scenario: Whole sheet shown on open

- **WHEN** a sheet opens
- **THEN** its whole body is on screen from the first frame it is shown
