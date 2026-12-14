## ADDED Requirements

### Requirement: Raising a hype level flashes the artist's colour

When the fan raises an artist's hype level (moves it towards Away), a burst of light in the artist's stable colour SHALL spread from the chosen dot and fade out within 600 ms, without moving the row or any control. Lowering a level SHALL NOT flash. The burst SHALL play after the change is shown, so a failed save that reverts the level shows the revert, not a second burst. Under reduced motion no burst SHALL play.

#### Scenario: Raising to Away
- **WHEN** the fan moves an artist from Home to Away
- **THEN** a burst in the artist's colour spreads from the Away dot and is gone within 600 ms, and the row does not move

#### Scenario: Lowering
- **WHEN** the fan moves an artist from Away to Near
- **THEN** no burst plays

#### Scenario: Reduced motion
- **WHEN** the fan raises a level while `prefers-reduced-motion: reduce` is active
- **THEN** no burst plays
