## MODIFIED Requirements

### Requirement: Snacks appear one at a time

In the fan app, at most one snack SHALL be visible at a time. A snack published while another is visible SHALL wait, and the waiting snacks SHALL appear in the order they were published, each after the one before it has finished its exit motion. A waiting snack SHALL NOT shorten the visible one's display time, such as an undo's 10 seconds. Two snacks cut it short instead: the app update snack gives way, and a replacing snack dismisses the one it replaces (see their own requirements).

#### Scenario: A second snack waits
- **WHEN** a snack is visible and a second snack is published
- **THEN** the second snack SHALL appear only after the first has been dismissed and its exit motion has ended
- **AND** at no moment SHALL two snacks be visible

#### Scenario: Waiting snacks keep their order
- **WHEN** three snacks are published within one second
- **THEN** they SHALL appear one after another in the order they were published

#### Scenario: An undo window is kept
- **WHEN** a fan unfollows an artist and, while its undo snack is visible, changes the hype level of another artist
- **THEN** the undo snack SHALL stay for its full display time, with its undo action available
- **AND** the hype snack SHALL appear after it

#### Scenario: Dismissing a waiting snack
- **WHEN** a caller invokes `snack.handle.dismiss()` on a snack that is still waiting
- **THEN** the snack SHALL be removed from the wait and SHALL never appear
- **AND** its `onDismiss` callback SHALL fire exactly once

### Requirement: A snack waits while the fan is reading or using it

The display time of a snack SHALL NOT run while the fan holds a pointer over the snack or while keyboard focus is inside it, and SHALL start again from the remaining time when the pointer leaves or focus moves out. A snack the fan has not touched keeps the display time stated in "A snack's display time follows the Material 3 snackbar durations". Under reduced motion this is unchanged.

#### Scenario: Pointer over a snack with an action

- **WHEN** a snack with an action has been shown for 6 seconds and the fan moves a pointer over it
- **THEN** the snack stays shown for as long as the pointer is over it
- **AND** when the pointer leaves, the snack hides after the 4 seconds that were left

#### Scenario: Focus inside a snack

- **WHEN** the fan moves keyboard focus onto the action of a snack
- **THEN** the snack is not hidden while the focus is there

### Requirement: Snack bars sit one step above the bottom navigation bar

While no control floats over the bottom edge of the screen, every snack bar, whatever its severity or sender, SHALL be placed at the bottom of the screen with its bottom edge one `space-s` step above the top of the bottom navigation bar and the bottom safe-area inset. The action menu stays sunk in the navigation bar in all cases (see action-menu "The action menu yields to a snack bar").

#### Scenario: No floating control
- **WHEN** a snack bar opens and the screen shows no control floating over its bottom edge
- **THEN** the gap between the snack bar's bottom edge and the navigation bar's top edge SHALL be one `space-s` step (16px)

#### Scenario: Same placement for every severity
- **WHEN** an info, warning and error snack bar are each shown in turn under the same conditions
- **THEN** all three SHALL occupy the same vertical position
