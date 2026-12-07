## ADDED Requirements

### Requirement: Follow CTA at the limit

When the fan already follows as many artists as their plan allows, tapping 「Follow」 in the concert sheet SHALL NOT follow the artist and SHALL open the follow-limit sheet for that artist; when the server refuses the follow because the fan is at the limit, the button SHALL read 「Follow」 again and the same sheet SHALL open; when the server refuses it because the fan has newly followed 50 artists today, the button SHALL read 「Follow」 again and a snack SHALL say 「今日フォローできるのは50組までです。明日またお試しください。」

#### Scenario: Fan at the limit taps Follow

- **WHEN** a LIVE HOUSE fan who follows 30 artists taps 「Follow」 in the concert sheet
- **THEN** the button still reads 「Follow」 and the follow-limit sheet opens

#### Scenario: Daily cap reached

- **WHEN** the server refuses the follow because the fan has newly followed 50 artists today
- **THEN** the button reads 「Follow」 again and the daily-cap snack is shown
