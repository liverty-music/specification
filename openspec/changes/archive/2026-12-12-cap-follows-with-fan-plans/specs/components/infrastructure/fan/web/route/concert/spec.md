## ADDED Requirements

### Requirement: A performer's follow control at the limit

When the fan already follows as many artists as their plan allows (a guest: 30), tapping a performer's follow control SHALL NOT follow the Artist and SHALL open the follow-limit sheet for that Artist; when the server refuses the follow because the fan is at the limit, the control SHALL show the Artist as not followed again and open the same sheet; when the server refuses it because the fan has newly followed 50 artists today, the control SHALL show the Artist as not followed again and a snack SHALL say 「今日フォローできるのは50組までです。明日またお試しください。」

#### Scenario: Guest at 30

- **WHEN** a guest who follows 30 artists taps a performer's follow control on the Concert page
- **THEN** the Artist is not followed and the follow-limit sheet opens with the Sign Up invitation

#### Scenario: Signed-in fan at the limit

- **WHEN** a LIVE HOUSE fan who follows 30 artists taps a performer's follow control
- **THEN** the Artist is not followed and the follow-limit sheet opens with HALL and ARENA
