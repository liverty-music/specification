## ADDED Requirements

### Requirement: Raising a hype level flashes the artist's colour

When the fan raises an artist's hype level with the 🔥 dots of the list view (moves it towards Away), a burst of light in the artist's stable colour SHALL spread from the chosen dot and fade out within 600 ms. The burst SHALL NOT move the row or any control; a prompt card that comes back with the hype change (global/prompt-card "One prompt card at the top of the list") still takes its place at the top of the list. Lowering a level SHALL NOT flash. The burst SHALL play after the change is shown, so a failed save that reverts the level shows the revert, not a second burst. Under reduced motion no burst SHALL play. A move in the Tier view ("Moving an artist in the Tier view") has no dot and SHALL NOT flash.

#### Scenario: Raising to Away
- **WHEN** the fan, with no closed prompt card to bring back, moves an artist from Home to Away
- **THEN** a burst in the artist's colour spreads from the Away dot and is gone within 600 ms, and the row does not move

#### Scenario: Raising brings back a closed prompt card
- **WHEN** a guest who closed the sign-up card moves an artist from Home to Away
- **THEN** the sign-up card is the first item of the list again, and the burst spreads from the artist's Away dot where the dot now is

#### Scenario: Lowering
- **WHEN** the fan moves an artist from Away to Near
- **THEN** no burst plays

#### Scenario: Reduced motion
- **WHEN** the fan raises a level while `prefers-reduced-motion: reduce` is active
- **THEN** no burst plays
