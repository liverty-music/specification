## MODIFIED Requirements

### Requirement: A snack's display time follows the Material 3 snackbar durations
A snack's display time follows the Material 3 snackbar durations: a snack without an action SHALL stay 4 seconds when its text is at most 30 characters and 10 seconds when it is longer, a snack with an action SHALL stay 10 seconds, and a snack that sets its own duration SHALL keep it. The text of a snack with two lines is both lines.

#### Scenario: Auto-dismiss after duration
- **WHEN** a snack is displayed
- **THEN** it leaves after its display time, with its exit motion

#### Scenario: Short message
- **WHEN** a snack without an action shows 「パスキーを追加しました。」 (12 characters)
- **THEN** it SHALL be dismissed 4 seconds after it appears

#### Scenario: Long message
- **WHEN** a snack without an action shows a message of 50 characters
- **THEN** it SHALL be dismissed 10 seconds after it appears

#### Scenario: Two short lines
- **WHEN** an error snack says シェアできませんでした (11 characters) and サービスに不具合が起きています (15 characters)
- **THEN** it SHALL be dismissed 4 seconds after it appears

#### Scenario: Two lines that are long together
- **WHEN** an error snack says Hype を変更できませんでした (16 characters) and インターネットにつながっていません (17 characters)
- **THEN** it SHALL be dismissed 10 seconds after it appears

#### Scenario: Snack with its own duration
- **WHEN** a snack is published with its own duration (for example the update snack, which never auto-dismisses)
- **THEN** that duration SHALL be used

### Requirement: Snacks appear one at a time

In the fan app, at most one snack SHALL be visible at a time. A snack published while another is visible SHALL wait, and the waiting snacks SHALL appear in the order they were published, each after the one before it has finished its exit motion. A waiting snack SHALL NOT shorten the visible one's display time, such as an undo's. Two snacks cut it short instead: a snack that stays until the fan acts gives way, and a replacing snack dismisses the one it replaces (see their own requirements).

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
- **WHEN** the screen closes a snack it sent while that snack is still waiting
- **THEN** the snack SHALL never appear
- **AND** it SHALL count as dismissed once

### Requirement: Snack bars sit one step above the bottom navigation bar

While no control floats over the bottom edge of the screen, every snack bar, whatever its severity or sender, SHALL be placed at the bottom of the screen with its bottom edge one `space-s` step above the top of the bottom navigation bar and the bottom safe-area inset. The action menu stays sunk in the navigation bar in all cases (see action-menu "The action menu yields to a snack bar").

#### Scenario: No floating control
- **WHEN** a snack bar opens and the screen shows no control floating over its bottom edge
- **THEN** the gap between the snack bar's bottom edge and the navigation bar's top edge SHALL be one `space-s` step (16px)

#### Scenario: Same placement for every severity
- **WHEN** an info and an error snack bar are each shown in turn under the same conditions
- **THEN** both SHALL occupy the same vertical position

### Requirement: Snack text is readable on every severity

A snack's message and action label SHALL keep a contrast of at least 4.5:1 against every point of what is behind them, for every severity, without depending on large text. Other surfaces' brand colours do not change for this.

#### Scenario: Message contrast on every severity

- **WHEN** an info and an error snack are shown
- **THEN** the message measures at least 4.5:1 against every point of its background

#### Scenario: Action contrast on every severity

- **WHEN** a snack with an action is shown in each severity
- **THEN** the action label measures at least 4.5:1 against what is behind it at every point

### Requirement: A change that could not be saved is put back and told

When a change the screen showed at once, such as a follow, an unfollow or a hype level, cannot be saved, the screen SHALL show the saved value again and an error snack SHALL say that it was not saved and why.

#### Scenario: The screen shows the saved value again

- **WHEN** saving a change fails
- **THEN** the screen shows what is saved and an error snack says the change was not saved and why

## ADDED Requirements

### Requirement: An error snack looks unlike an info snack

An info snack SHALL have a gradient of the brand colours. An error snack, the one look of every failure, SHALL have the inverse surface colour of the theme behind text in its paired colour, with a red warning icon that measures at least 3:1 against it. Its two lines are what could not be done and why; neither its colour nor its icon is the only sign of the failure.

#### Scenario: Info

- **WHEN** an info snack is shown
- **THEN** its background is a gradient of the brand colours

#### Scenario: Error

- **WHEN** an error snack is shown
- **THEN** its background is the inverse surface colour and its icon is the red warning icon

#### Scenario: Two lines on a narrow screen

- **WHEN** an error snack says discovery could not save a follow on a 360 px wide screen
- **THEN** each line is shown in full

### Requirement: A snack that stays gives way to every other snack

In the fan app, a snack that stays until the fan acts, the offer of an update or an expired sign-in, SHALL give way to every other snack: when another snack is published while it is visible, it SHALL leave without being dismissed and SHALL appear again when no other snack is visible or waiting. Of two that stay, the later one SHALL be shown first.

#### Scenario: The update snack gives way

- **WHEN** the app update snack is visible and a follow publishes a snack
- **THEN** the update snack leaves, the follow snack appears, and the update snack appears again after the follow snack has left
- **AND** the update is neither applied nor lost

#### Scenario: Two snacks that stay

- **WHEN** an update is offered, then the sign-in expires, then a follow fails
- **THEN** the error snack of the follow appears next, then the expired sign-in, and the offer of the update once the fan has closed that

## REMOVED Requirements

### Requirement: Each severity has its own snack colour

**Reason**: A failure has one look, and no message is shown as a warning any more.

**Migration**: "An error snack looks unlike an info snack".

### Requirement: The app update snack gives way to every other snack

**Reason**: The snack of an expired sign-in stays too.

**Migration**: "A snack that stays gives way to every other snack".
