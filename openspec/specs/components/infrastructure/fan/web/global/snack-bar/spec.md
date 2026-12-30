# Snack Bar

## Purpose

Shows short messages at the bottom of the screen, one at a time in the fan app, and a persistent snack bar that notifies the user when an app update is ready to install, with a prominent action to apply it.

## Requirements

### Requirement: A snack's display time follows the Material 3 snackbar durations
A snack's display time follows the Material 3 snackbar durations: a snack without an action SHALL stay 4 seconds when its message is at most 30 characters and 10 seconds when it is longer, a snack with an action SHALL stay 10 seconds, and a snack that sets its own duration SHALL keep it.

#### Scenario: Auto-dismiss after duration
- **WHEN** a snack is displayed
- **THEN** it leaves after its display time, with its exit motion

#### Scenario: Short message
- **WHEN** a snack without an action shows 「パスキーを追加しました。」 (12 characters)
- **THEN** it SHALL be dismissed 4 seconds after it appears

#### Scenario: Long message
- **WHEN** a snack without an action shows a message of 50 characters
- **THEN** it SHALL be dismissed 10 seconds after it appears

#### Scenario: Snack with its own duration
- **WHEN** a snack is published with its own duration (for example the update snack, which never auto-dismisses)
- **THEN** that duration SHALL be used

### Requirement: The update action stands out as a button on the snack bar

When the update snack is displayed, its action button (labelled with `pwa.updateAction`) SHALL be visually distinguished from the snack body text so that users immediately identify it as a button. The button SHALL use the on-container button style in the compact snack-bar size (see UI Primitives): a translucent white fill, a white border and the shared button corner radius.

#### Scenario: Action button appears in the on-container style
- **WHEN** the update snack is visible with the action button
- **THEN** the action button SHALL have a white border at least 1.5px wide and a translucent white fill
- **AND** its corner radius SHALL equal the shared button corner radius (12px)

### Requirement: The update action glows three times and then stays still

When the update snack appears, its action button SHALL glow three times and then stay still for as long as the snack is shown. The glow SHALL NOT play when `prefers-reduced-motion: reduce` is active.

#### Scenario: The glow plays three times, then stops
- **WHEN** the update snack appears
- **THEN** the action button SHALL glow exactly three times
- **AND** after the third glow the button SHALL remain still while the snack stays open

#### Scenario: Animation is suppressed under reduced motion
- **WHEN** the user's OS has `prefers-reduced-motion: reduce` set
- **THEN** the glow SHALL NOT play
- **AND** the border and fill SHALL still be applied

### Requirement: The update snack shows no leading icon

The update snack SHALL show no leading icon, so its message (「新しいバージョンがあります」) and action fit one row on a 360px screen.

#### Scenario: No leading icon
- **WHEN** the update snack is visible
- **THEN** it SHALL show no leading icon
- **AND** on a 360px-wide screen its message SHALL fit one line beside the action

### Requirement: Snacks appear one at a time

In the fan app, at most one snack SHALL be visible at a time. A snack published while another is visible SHALL wait, and the waiting snacks SHALL appear in the order they were published, each after the one before it has finished its exit motion. A waiting snack SHALL NOT shorten the visible one's display time, such as an undo's. Two snacks cut it short instead: the app update snack gives way, and a replacing snack dismisses the one it replaces (see their own requirements).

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

### Requirement: A replacing snack takes the place of its sender's earlier snack

In the fan app, a snack that a sender marks as replacing its own earlier snack SHALL take that snack's place: a visible one is dismissed at once and the new snack appears next, and a waiting one is replaced where it waits.

#### Scenario: Replacing an earlier snack
- **WHEN** a screen shows a snack for an artist and then publishes a new snack that replaces its earlier snack for the same artist
- **THEN** the earlier snack SHALL be dismissed and the new snack SHALL appear next, before any other waiting snack
- **AND** only one snack SHALL be shown for that artist

### Requirement: The app update snack gives way to every other snack

In the fan app, the app update snack, which stays until the fan acts, SHALL give way to every other snack: when another snack is published while it is visible, it SHALL leave without being dismissed and SHALL appear again when no other snack is visible or waiting.

#### Scenario: The update snack gives way
- **WHEN** the app update snack is visible and a follow publishes a snack
- **THEN** the update snack SHALL leave, the follow snack SHALL appear, and the update snack SHALL appear again after the follow snack has left
- **AND** the update SHALL NOT be applied or lost

### Requirement: Snack bars sit one step above the bottom navigation bar

While no control floats over the bottom edge of the screen, every snack bar, whatever its severity or sender, SHALL be placed at the bottom of the screen with its bottom edge one `space-s` step above the top of the bottom navigation bar and the bottom safe-area inset. The action menu stays sunk in the navigation bar in all cases (see action-menu "The action menu yields to a snack bar").

#### Scenario: No floating control
- **WHEN** a snack bar opens and the screen shows no control floating over its bottom edge
- **THEN** the gap between the snack bar's bottom edge and the navigation bar's top edge SHALL be one `space-s` step (16px)

#### Scenario: Same placement for every severity
- **WHEN** an info, warning and error snack bar are each shown in turn under the same conditions
- **THEN** all three SHALL occupy the same vertical position

### Requirement: A message appears in a snack at the bottom of the screen

A message SHALL appear in a snack at the bottom of the screen with its text, and with an icon for its severity unless the sender gives none. A snack MAY offer one action; using it does the action and closes the snack. It rises into place and sinks out, and with reduced motion only fades. The screen that sent a snack can close it early. The fan app's snacks have no close button.

#### Scenario: A message is shown

- **WHEN** a screen reports a result
- **THEN** a snack with that text and its severity's icon appears at the bottom

#### Scenario: A snack with an action

- **WHEN** the fan taps the action of a snack
- **THEN** the action is done and the snack leaves

#### Scenario: Closed by the screen that sent it

- **WHEN** the screen closes the snack it sent before its time is over
- **THEN** the snack leaves at once

#### Scenario: It rises and sinks

- **WHEN** a snack appears and later leaves
- **THEN** it rises into place and sinks out, staying visible until it has gone

#### Scenario: With reduced motion

- **WHEN** the fan has asked for reduced motion
- **THEN** the snack fades in and out over at most 100 ms without moving

#### Scenario: No close button in the fan app

- **WHEN** a snack appears in the fan app
- **THEN** it has no close button

### Requirement: A snack does not block the screen

While a snack is shown the fan SHALL be able to use the rest of the screen. It is shown above an open dialog and announced to screen readers.

#### Scenario: The page stays usable

- **WHEN** a snack is shown
- **THEN** the rest of the screen still takes taps

#### Scenario: Above an open dialog

- **WHEN** a snack appears while a dialog is open
- **THEN** the snack is shown above the dialog

#### Scenario: Announced to screen readers

- **WHEN** a snack appears
- **THEN** a screen reader announces its text without moving focus

### Requirement: Each severity has its own snack colour

An info snack SHALL have a gradient of the brand colours, a warning snack a deep amber and an error snack a deep red gradient.

#### Scenario: Info

- **WHEN** an info snack is shown
- **THEN** its background is a gradient of the brand colours

#### Scenario: Warning

- **WHEN** a warning snack is shown
- **THEN** its background is a deep amber

#### Scenario: Error

- **WHEN** an error snack is shown
- **THEN** its background is a deep red gradient

### Requirement: Snack text is readable on every severity

A snack's message and action label SHALL keep a contrast of at least 4.5:1 against every point of what is behind them, for every severity, without depending on large text. Other surfaces' brand colours do not change for this.

#### Scenario: Message contrast on every severity

- **WHEN** an info, a warning and an error snack are shown
- **THEN** the white message measures at least 4.5:1 against every point of its background

#### Scenario: Action contrast on every severity

- **WHEN** a snack with an action is shown in each severity
- **THEN** the action label measures at least 4.5:1 against the action's translucent fill over every point of the background

### Requirement: A fan swipes a snack away

A fan SHALL be able to dismiss any snack by swiping it left or right. A swipe short of half its width brings it back. A swiped snack counts as dismissed once, when it has come to rest at the side, exactly as any other dismiss, so an undo offered on it is then over.

#### Scenario: Swipe past the dismiss point

- **WHEN** the fan drags a snack sideways past half its width and releases it
- **THEN** it leaves in that direction and is dismissed once

#### Scenario: Short swipe

- **WHEN** the fan drags a snack sideways by less than half its width and releases it
- **THEN** it returns to its place and stays

#### Scenario: A swiped snack leaves cleanly

- **WHEN** the fan swipes a snack past the dismiss point
- **THEN** it is dismissed only after it has come to rest, without an error

#### Scenario: Swiping the update offer away

- **WHEN** the fan swipes away the offer of a new version
- **THEN** the snack leaves and the app is not updated

#### Scenario: Swipe under reduced motion

- **WHEN** the fan swipes a snack away with reduced motion
- **THEN** it fades out without moving

### Requirement: A snack's time stops while the fan is using it

A snack's display time SHALL not run while the fan holds it, has a pointer over it or keyboard focus inside it, or while it is still moving sideways. It goes on with the time that was left.

#### Scenario: Holding pauses the timer

- **WHEN** a 4 second snack shown for 3 seconds is held for 5 seconds and released
- **THEN** it is dismissed 1 second after the release

#### Scenario: A moving swipe pauses the timer

- **WHEN** a swiped snack keeps moving and then returns to its place
- **THEN** it has the time that was left when the swipe began

#### Scenario: Pointer over a snack with an action

- **WHEN** a pointer rests over a snack and later leaves
- **THEN** the snack stays while the pointer is over it, then for the time that was left

#### Scenario: Focus inside a snack

- **WHEN** the fan moves keyboard focus onto the action of a snack
- **THEN** the snack is not hidden while the focus is there

### Requirement: A new version of the app is offered in a snack that stays

When a new version of the app is ready, a snack with an update action SHALL offer it and stay until the fan acts or dismisses it. Taking it restarts the app on the new version. At most one offer is shown.

#### Scenario: The offer appears

- **WHEN** a new version is ready
- **THEN** a snack offers to update and does not leave on its own

#### Scenario: Taking the offer

- **WHEN** the fan taps the update action
- **THEN** the app restarts on the new version

#### Scenario: One offer at a time

- **WHEN** a newer version is ready while an offer is shown
- **THEN** the new offer takes the place of the earlier one

### Requirement: A change that could not be saved is put back and told

When a change the screen showed at once, such as a follow, an unfollow or a hype level, cannot be saved, the screen SHALL show the saved value again and a snack SHALL say that it was not saved.

#### Scenario: The screen shows the saved value again

- **WHEN** saving a change fails
- **THEN** the screen shows what is saved and a snack says the change was not saved

### Requirement: A snack stays clear of floating controls

While a control floats over the bottom edge of the screen (the swap tile of Discovery or My Artists, or the Done bar of My Artists' edit mode), a snack SHALL sit one `space-3xs` step above it. The control stays where it was and stays tappable.

#### Scenario: A floating control stays in place

- **WHEN** a snack appears while Discovery's swap tile is shown
- **THEN** the snack sits above the tile, which stays in place and tappable

#### Scenario: The Done bar of edit mode stays tappable

- **WHEN** a snack appears on My Artists in edit mode
- **THEN** a tap on the Done button reaches it

#### Scenario: My Artists' swap tile stays in place

- **WHEN** a snack appears while My Artists' swap tile is shown
- **THEN** the snack sits above the tile, which stays in place and tappable
