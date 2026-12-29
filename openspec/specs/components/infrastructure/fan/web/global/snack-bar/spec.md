# Snack Bar

## Purpose

Shows short messages at the bottom of the screen, one at a time in the fan app, and a persistent snack bar that notifies the user when an app update is ready to install, with a prominent action to apply it.

## Requirements

### Requirement: Snack Bar Component
The system SHALL provide a `<snack-bar>` custom element (renamed from `<toast-notification>`) that displays transient status messages using the Popover API, with each snack as an independent `popover="manual"` element managed by browser-native entry/exit transitions. A dismissed snack SHALL stay on screen until its exit motion has ended. The fan app shows one snack at a time (see "Snacks appear one at a time").

#### Scenario: Snack display on event publish
- **WHEN** a `Snack` event is published via `IEventAggregator`
- **THEN** the component SHALL create a new element with `popover="manual"` attribute once it is the snack's turn (see "Snacks appear one at a time")
- **AND** the element SHALL be made visible via `showPopover()`
- **AND** the snack SHALL display the event's `message` text and an icon matching the `severity`

#### Scenario: Programmatic dismiss via handle
- **WHEN** a caller invokes `snack.handle.dismiss()` on a visible snack
- **THEN** `hidePopover()` SHALL be called immediately
- **AND** the auto-dismiss timer SHALL be cleared
- **AND** the `onDismiss` callback SHALL fire exactly once

#### Scenario: DOM cleanup after exit transition
- **WHEN** a visible snack is dismissed by its timer, its handle, its action, its close button or a swipe
- **THEN** the snack SHALL stay in the document, sinking and fading out, until its exit transition has ended
- **AND** only then SHALL it be removed

#### Scenario: Multiple simultaneous snacks
- **WHEN** multiple `Snack` events are published in rapid succession
- **THEN** each snack, when it appears, SHALL be an independent popover element in the Top Layer
- **AND** dismissing one snack SHALL NOT interfere with another snack's transitions or lifecycle
- **AND** the snacks SHALL appear one after another, as "Snacks appear one at a time" states, never two in the same place

#### Scenario: Snack action button
- **WHEN** a `Snack` event includes an `action` option with `label` and `callback`
- **THEN** the snack SHALL display an action button with the given label
- **AND** clicking the button SHALL invoke the callback and dismiss the snack

#### Scenario: Reduced motion preference
- **WHEN** `prefers-reduced-motion: reduce` is active
- **THEN** the snack SHALL still be dismissed and removed correctly
- **AND** the snack SHALL fade in and out over at most 100 ms with no movement, in place of its usual entry and exit motion

#### Scenario: CSS entry animation
- **WHEN** a snack popover is opened via `showPopover()`
- **THEN** the snack SHALL rise into place from below, animating from `opacity: 0; transform: translateY(1rem)` to `opacity: 1; transform: translateY(0)`
- **AND** the entry state SHALL be defined via `@starting-style` inside `:popover-open`

#### Scenario: CSS exit animation
- **WHEN** a snack popover is closed via `hidePopover()`
- **THEN** the snack SHALL sink out of place, animating from `opacity: 1; transform: translateY(0)` to `opacity: 0; transform: translateY(1rem)`
- **AND** the transition SHALL include `display allow-discrete` and `overlay allow-discrete` to keep the element visible in the Top Layer until the animation completes

#### Scenario: Snack severity visual variants
- **WHEN** a snack has severity `info`
- **THEN** the background SHALL use a gradient in the brand hues (from brand-primary's hue to brand-secondary's), darkened so that white text meets 4.5:1 across it
- **WHEN** a snack has severity `warning`
- **THEN** the background SHALL use a deep amber gradient, dark enough that white text meets 4.5:1 across it
- **WHEN** a snack has severity `error`
- **THEN** the background SHALL use a deep red gradient

#### Scenario: Accessibility
- **WHEN** a snack is displayed
- **THEN** the snack element SHALL have `role="status"` for screen reader announcement
- **AND** the snack SHALL be non-modal (SHALL NOT make background content inert)

#### Scenario: Top Layer stacking with dialogs
- **WHEN** a snack is shown while a `<dialog>` is open via `showModal()`
- **THEN** the snack popover SHALL appear above the dialog because `showPopover()` appends to the top of the Top Layer stack
- **AND** no manual `hidePopover()`/`showPopover()` re-insertion SHALL be needed

### Requirement: A snack's display time follows the Material 3 snackbar durations
A snack's display time follows the Material 3 snackbar durations: a snack without an action SHALL stay 4 seconds when its message is at most 30 characters and 10 seconds when it is longer, a snack with an action SHALL stay 10 seconds, and a snack that sets its own duration SHALL keep it.

#### Scenario: Auto-dismiss after duration
- **WHEN** a snack is displayed
- **THEN** the component SHALL call `hidePopover()` after the snack's display time
- **AND** the CSS exit transition SHALL play before the element is removed from the Top Layer

#### Scenario: Short message
- **WHEN** a snack without an action shows 「パスキーを追加しました。」 (12 characters)
- **THEN** it SHALL be dismissed 4 seconds after it appears

#### Scenario: Long message
- **WHEN** a snack without an action shows a message of 50 characters
- **THEN** it SHALL be dismissed 10 seconds after it appears

#### Scenario: Snack with its own duration
- **WHEN** a snack is published with its own duration (for example the update snack, which never auto-dismisses)
- **THEN** that duration SHALL be used

### Requirement: The SPA shows a persistent update toast when a waiting SW is detected after user interaction

When the service worker registration reports a waiting SW (`onNeedRefresh` callback) after the user has begun interacting with the page, the SPA SHALL publish a non-auto-dismissing `Snack` notification with an action button that, when tapped, sends `SKIP_WAITING` to the waiting SW, triggering a `controllerchange` event and a single-shot page reload.

#### Scenario: Update toast shown after user interaction

- **WHEN** a new Service Worker reaches the `installed` (waiting) state
- **AND** the user has already performed at least one pointer or keyboard interaction with the page
- **THEN** the SPA SHALL publish a `Snack` event via `IEventAggregator` with:
  - severity: `info`
  - `duration: Infinity` (no auto-dismiss)
  - an `action` button labelled with the i18n key `pwa.updateAction`
- **AND** at most one update `Snack` SHALL be active at a time

#### Scenario: Tapping the update action triggers reload

- **WHEN** the user taps the [更新] action on the update Snack
- **THEN** `updateSW(true)` SHALL be called (dispatches `SKIP_WAITING` to the waiting SW)
- **AND** the page SHALL reload exactly once via `controllerchange`
- **AND** after reload the page SHALL be controlled by the new Service Worker

#### Scenario: No duplicate reloads (reloop guard)

- **WHEN** `controllerchange` fires
- **THEN** `location.reload()` SHALL be called at most once per lifecycle
- **AND** a subsequent `controllerchange` event (e.g., from another tab's skipWaiting) SHALL NOT trigger a second reload on the same page

### Requirement: Fire-and-forget failures show a snack and revert optimistic UI
The system SHALL replace silent error swallowing in services with explicit error states that callers can distinguish from empty-data states.

#### Scenario: Service method returns error result instead of empty fallback
- **WHEN** a service method fails to fetch data from the backend
- **THEN** the method SHALL throw the error to the caller (not silently return an empty array or false)
- **AND** the caller SHALL handle the error via `promise.bind` catch block or explicit try/catch with user feedback

#### Scenario: Fire-and-forget operations provide user feedback on failure
- **WHEN** a fire-and-forget RPC operation (e.g., artist follow) fails
- **THEN** the system SHALL display an error snack informing the user of the failure
- **AND** the system SHALL revert any optimistic UI updates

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

### Requirement: Snack text meets WCAG AA contrast

Every snack bar's message and its action label SHALL keep a contrast ratio of at least 4.5:1 against the container colour behind them at every point of the container's gradient, for every severity. This applies to the action's own fill as well: the on-container action's translucent white fill over the gradient.

#### Scenario: Action contrast on every severity
- **WHEN** a snack bar with an action (such as the update snack) is shown in each severity
- **THEN** the action's label SHALL measure at least 4.5:1 against the action's translucent fill laid over every point of the container gradient, both ends included

### Requirement: The snack container colours themselves meet the contrast minimum

The minimum contrast ratio of 4.5:1 for every snack bar's message and action label SHALL be met by the container colours and SHALL NOT depend on the text being large. The brand colours used by other surfaces (the action menu, the navigation bar, the filled button) SHALL NOT change for this.

#### Scenario: Message contrast on every severity
- **WHEN** an info, a warning and an error snack bar are each shown
- **THEN** the white message SHALL measure at least 4.5:1 against every point of that snack's container gradient, both ends included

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

### Requirement: A horizontal swipe dismisses a snack
A fan SHALL be able to dismiss any snack by swiping it left or right. A snack whose swipe does not reach the dismiss point SHALL return to its place. A swiped snack SHALL be dismissed once the swipe has come to rest away from its place, not while the snack is still moving, and it SHALL leave without raising an error.

#### Scenario: Swipe past the dismiss point
- **WHEN** the fan drags a snack sideways until less than half of it remains in its place and releases it
- **THEN** the snack SHALL leave in the direction of the swipe and be dismissed
- **AND** its `onDismiss` callback SHALL fire exactly once

#### Scenario: Short swipe
- **WHEN** the fan drags a snack sideways by less than half its width and releases it
- **THEN** the snack SHALL return to its place and stay open

#### Scenario: A swiped snack leaves cleanly
- **WHEN** the fan swipes a snack past the dismiss point and releases it
- **THEN** the snack SHALL be dismissed only after it has come to rest at the side
- **AND** no error SHALL be raised while it leaves and is removed

### Requirement: A dismiss by swipe behaves like any other dismiss
A dismiss by swipe SHALL be the same as any other dismiss: its `onDismiss` callback fires once, so an undo window closes and commits, and the exit motion plays.

#### Scenario: Swipe on a snack that stays until the fan acts
- **WHEN** the fan swipes away the app update snack
- **THEN** the snack SHALL be dismissed and the update SHALL NOT be applied

#### Scenario: Swipe under reduced motion
- **WHEN** `prefers-reduced-motion: reduce` is active and the fan swipes a snack past the dismiss point
- **THEN** the snack SHALL be dismissed, and SHALL fade out over at most 100 ms without moving before it is removed

### Requirement: A held or moving snack pauses its display timer
While a finger or pointer holds a snack, its display timer SHALL pause, and it SHALL resume with the time that was left when the snack is released without being dismissed. While a snack the fan has touched or scrolled is still moving sideways, its display timer SHALL pause as well, and it SHALL resume with the time that was left when the snack comes to rest in its place.

#### Scenario: Holding pauses the timer
- **WHEN** a 4-second snack has been shown for 3 seconds and the fan then holds it for 5 seconds without dismissing it
- **THEN** the snack SHALL still be open when released
- **AND** it SHALL be dismissed 1 second after it is released

#### Scenario: A moving swipe pauses the timer
- **WHEN** a 4-second snack has 1 second left and the fan swipes it with a trackpad, so it keeps moving for 2 seconds and then returns to its place
- **THEN** the snack SHALL still be open when it comes to rest
- **AND** it SHALL be dismissed 1 second after it has come to rest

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

### Requirement: Snack bars sit above the bottom navigation and any floating control

While a screen shows a control floating over its bottom edge (the swap tile of Discovery or My Artists, or the Done bar of My Artists' edit mode), the snack bar SHALL sit one `space-3xs` step above that control instead of one `space-s` step above the top of the bottom navigation bar and the bottom safe-area inset, and the control SHALL NOT move.

#### Scenario: A floating control stays in place
- **WHEN** a snack bar opens on Discovery while the swap tile is shown
- **THEN** the snack bar's bottom edge SHALL sit one `space-3xs` step above the swap tile's top edge
- **AND** the swap tile SHALL stay where it was and stay tappable

#### Scenario: The Done bar of edit mode stays tappable
- **WHEN** a snack bar opens on My Artists in edit mode
- **THEN** the snack bar's bottom edge SHALL sit one `space-3xs` step above the Done bar's top edge
- **AND** a tap at the centre of the Done button SHALL reach the Done button

### Requirement: Snack bars sit above My Artists' swap tile

While My Artists shows its swap tile (the tile that switches between the list view and the Tier view), a snack bar SHALL place its bottom edge one `space-3xs` step above the swap tile's top edge, the same step as above Discovery's swap tile. The swap tile SHALL stay where it was and stay tappable.

#### Scenario: My Artists' swap tile stays in place
- **WHEN** a snack bar opens on My Artists while the swap tile is shown
- **THEN** the snack bar's bottom edge SHALL sit one `space-3xs` step above the swap tile's top edge
- **AND** the swap tile SHALL stay where it was and stay tappable
