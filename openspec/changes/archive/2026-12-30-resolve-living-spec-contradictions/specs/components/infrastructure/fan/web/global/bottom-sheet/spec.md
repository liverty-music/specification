## REMOVED Requirements

### Requirement: A bottom sheet's dismiss scroll is its close animation

**Reason**: Two of its scenarios are titled "Close animation completes within 160ms" and say that the close has no fixed duration. A MODIFIED requirement cannot rename a scenario.

**Migration**: "A bottom sheet closes by its dismiss scroll" states the same behavior under scenario names that match it.

## MODIFIED Requirements

### Requirement: The sheet rises from the bottom edge on entry

A bottom sheet SHALL enter by moving up from below the bottom edge of the screen into its resting place over the `md.sys.motion.duration.medium4` duration (400 ms) with the `md.sys.motion.easing.emphasized-decelerate` easing, and SHALL NOT fade in. The close stays the dismiss scroll described in "A bottom sheet closes by its dismiss scroll". Under reduced motion the sheet fades in over at most 100 ms, with no movement.

#### Scenario: The sheet enters by moving, not by fading

- **WHEN** a bottom sheet opens
- **THEN** the sheet starts one sheet-height below its resting place and moves to it
- **AND** its opacity is 1 from the first frame

#### Scenario: Entry under reduced motion

- **WHEN** a bottom sheet opens while `prefers-reduced-motion: reduce` is active
- **THEN** the sheet is at its resting place in the first frame and fades in over at most 100 ms

## ADDED Requirements

### Requirement: A bottom sheet closes by its dismiss scroll
Dismissing a `<bottom-sheet>` SHALL be performed by scrolling its scroll container to the closed snap stop; the popover SHALL be hidden (`hidePopover()`) only after that scroll has ended or, after a swipe, the observer confirms the sheet has left the viewport, so the dismiss scroll itself is the (native, momentum-driven, interruptible) close animation.

#### Scenario: Background interactive during the close animation
- **WHEN** the user dismisses the sheet and the close scroll begins
- **THEN** the CE SHALL lift the background `inert` as soon as the dismiss is underway (not only after the popover is fully hidden)
- **AND** the user SHALL be able to interact with background content (e.g. tap another concert card) during the close animation without waiting for the sheet to fully close
- **NOTE** This removes the prior "operation lock", where the modal `<dialog>` `::backdrop` plus `overlay ... allow-discrete` blocked all background pointer events for the entire close animation.

#### Scenario: Bounce-back prevention after dismiss-zone snap
- **WHEN** the user begins a swipe-down dismiss and then reverses direction (scrolls the sheet back up) before it leaves the viewport
- **THEN** the sheet SHALL settle back to `.sheet-body` and remain open, with no `hidePopover()` call and no `sheet-closed` event
- **AND** after a genuine dismiss, a subsequent upward page scroll SHALL NOT cause the sheet to reappear
- **AND** the CE SHALL achieve this WITHOUT setting `pointer-events: none` on `.scroll-area`
- **NOTE** Because no `close()` is committed mid-gesture and there is no separate opacity/`overlay` fade competing with the scroll, reversing the gesture is honored as ordinary direct manipulation rather than being overridden — eliminating the prior bounce-back defect.

#### Scenario: The close is the dismiss scroll
- **WHEN** the sheet is dismissed by any mechanism (swipe, tap-outside, ESC, Android back, programmatic)
- **THEN** the visible close SHALL be the scroll of `.scroll-area` to the closed snap stop, coupled with the scroll-driven backdrop fade
- **AND** `hidePopover()` SHALL be called only once the sheet is off screen (the `IntersectionObserver` after a swipe; otherwise the dismiss scroll ending at the closed stop, or staying quiet for 1.5 s), so the slide-out is fully visible
- **AND** the CE SHALL NOT rely on a fixed-duration opacity/`overlay allow-discrete` fade decoupled from the scroll to perform the close

#### Scenario: Gesture-coupled backdrop fade
- **WHEN** the browser supports scroll-driven animations (`@supports (animation-timeline: scroll())`)
- **THEN** the `::backdrop` opacity (and its blur) SHALL be driven by the `.scroll-area` scroll position via `animation-timeline: scroll()`, so the backdrop fades as the user swipes the sheet toward the dismiss zone and is fully cleared by the dismiss threshold
- **WHEN** the browser does NOT support scroll-driven animations (e.g., Firefox)
- **THEN** the `::backdrop` SHALL fall back to an opacity `transition` on open/close (the prior behavior)

#### Scenario: The dismiss scroll is smooth unless motion is reduced
- **WHEN** `prefers-reduced-motion: reduce` is NOT active
- **THEN** the dismiss scroll SHALL scroll smoothly for the slide-out
- **WHEN** `prefers-reduced-motion: reduce` is active
- **THEN** the close SHALL resolve instantly (jump-scroll), with no smooth animation

#### Scenario: Reduced motion
- **WHEN** `prefers-reduced-motion: reduce` is active
- **THEN** the sheet SHALL fade in over at most 100 ms with no movement, and the close SHALL resolve at once, with no smooth dismiss scroll animation
- **AND** the scroll-driven backdrop fade SHALL likewise clear at once on close
