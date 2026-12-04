## MODIFIED Requirements

### Requirement: A horizontal swipe dismisses a snack
A fan SHALL be able to dismiss any snack by swiping it left or right. While a finger or pointer holds a snack, its display timer SHALL pause, and it SHALL resume with the time that was left when the snack is released without being dismissed. A snack whose swipe does not reach the dismiss point SHALL return to its place. A dismiss by swipe SHALL be the same as any other dismiss: its `onDismiss` callback fires once, so an undo window closes and commits, and the exit motion plays. While a snack the fan has touched or scrolled is still moving sideways, its display timer SHALL pause as well, and it SHALL resume with the time that was left when the snack comes to rest in its place. A swiped snack SHALL be dismissed once the swipe has come to rest away from its place, not while the snack is still moving, and it SHALL leave without raising an error.

#### Scenario: Swipe past the dismiss point
- **WHEN** the fan drags a snack sideways until less than half of it remains in its place and releases it
- **THEN** the snack SHALL leave in the direction of the swipe and be dismissed
- **AND** its `onDismiss` callback SHALL fire exactly once

#### Scenario: Short swipe
- **WHEN** the fan drags a snack sideways by less than half its width and releases it
- **THEN** the snack SHALL return to its place and stay open

#### Scenario: Holding pauses the timer
- **WHEN** a 4-second snack has been shown for 3 seconds and the fan then holds it for 5 seconds without dismissing it
- **THEN** the snack SHALL still be open when released
- **AND** it SHALL be dismissed 1 second after it is released

#### Scenario: Swipe on a snack that stays until the fan acts
- **WHEN** the fan swipes away the app update snack
- **THEN** the snack SHALL be dismissed and the update SHALL NOT be applied

#### Scenario: Swipe under reduced motion
- **WHEN** `prefers-reduced-motion: reduce` is active and the fan swipes a snack past the dismiss point
- **THEN** the snack SHALL be dismissed, and SHALL fade out over at most 100 ms without moving before it is removed

#### Scenario: A swiped snack leaves cleanly
- **WHEN** the fan swipes a snack past the dismiss point and releases it
- **THEN** the snack SHALL be dismissed only after it has come to rest at the side
- **AND** no error SHALL be raised while it leaves and is removed

#### Scenario: A moving swipe pauses the timer
- **WHEN** a 4-second snack has 1 second left and the fan swipes it with a trackpad, so it keeps moving for 2 seconds and then returns to its place
- **THEN** the snack SHALL still be open when it comes to rest
- **AND** it SHALL be dismissed 1 second after it has come to rest
