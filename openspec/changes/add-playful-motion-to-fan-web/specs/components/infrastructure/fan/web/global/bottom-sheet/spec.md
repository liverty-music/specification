## ADDED Requirements

### Requirement: A sheet may cover the whole screen

A bottom sheet SHALL take a `fullscreen` attribute, `false` by default. A full-screen sheet SHALL cover the whole viewport, the navigation bar and the safe areas included, with no dimmed area above its body and no handle bar; its consumer SHALL give it a top bar with a close button. It SHALL keep every other behaviour of a sheet: the swipe down, Escape and back close it, focus stays inside it, the page behind is inert, and another sheet can open over it. When its consumer opens it from an element on screen, it SHALL grow from that element's box instead of rising from the bottom edge, and closing it SHALL shrink it back into that element while the element is on screen.

#### Scenario: Covering the navigation bar
- **WHEN** a full-screen sheet is open on a phone
- **THEN** no part of the navigation bar or the page shows around it, and no tap reaches them

#### Scenario: Swipe down still closes it
- **WHEN** the fan drags a full-screen sheet down by more than 100 px and lets go
- **THEN** the sheet closes

#### Scenario: A sheet over a full-screen sheet
- **WHEN** the follow-limit sheet opens over a full-screen concert sheet
- **THEN** the follow-limit sheet is on top and takes taps and Escape, as "The sheet on top is the one in use" describes

## MODIFIED Requirements

### Requirement: The sheet rises from the bottom edge on entry

A bottom sheet SHALL enter by moving up from below the bottom edge of the screen into its resting place over the `md.sys.motion.duration.medium4` duration (400 ms) with the `md.sys.motion.easing.emphasized-decelerate` easing, and SHALL NOT fade in. The backdrop of a sheet that cannot be dismissed, and of any sheet in a browser without scroll-driven animations, fades in over the same duration; a dismissable sheet's backdrop follows the scroll position. The close stays the dismiss scroll described in "Close animation completes within 160ms". A full-screen sheet that its consumer opens from an element on screen SHALL instead grow from that element, as "A sheet may cover the whole screen" describes. Under reduced motion the sheet fades in over at most 100 ms, with no movement.

#### Scenario: The sheet enters by moving, not by fading

- **WHEN** a bottom sheet opens
- **THEN** the sheet starts one sheet-height below its resting place and moves to it
- **AND** its opacity is 1 from the first frame

#### Scenario: Entry under reduced motion

- **WHEN** a bottom sheet opens while `prefers-reduced-motion: reduce` is active
- **THEN** the sheet is at its resting place in the first frame and fades in over at most 100 ms
