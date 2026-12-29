# Bottom Sheet

## Purpose

Provides the shared bottom sheet used across the app as the single overlay surface for dialogs such as artist selection and the follow action inside the concert sheet.

## Requirements

### Requirement: Follow CTA in Concert Sheet

When a signed-in fan views a concert opened from the Concerts view on Discovery, the concert sheet SHALL provide a follow action for artists the fan has not yet followed, placed on the right of the artist name in the sheet's header so that it is seen without scrolling. This makes following an artist a natural outcome of finding a concert nearby.

#### Scenario: Follow button visible for unfollowed artist in Concerts view context

- **WHEN** the fan opens the concert sheet for a concert in the Concerts view
- **AND** the concert's artist is not in the fan's followed artists list
- **THEN** the sheet SHALL display a 「Follow」 button on the right of the artist name, above the date and venue

#### Scenario: Follow button hidden in My Timetable context

- **WHEN** the user opens the concert sheet for a concert in the timetable
- **THEN** the follow button SHALL NOT be displayed regardless of follow status
- **AND** the sheet behavior SHALL be unchanged from the pre-feature state

#### Scenario: Follow button absent when artist data is unresolved

- **WHEN** the concert sheet is opened for a concert whose `artist` field is `undefined` (performer not yet resolved)
- **THEN** the follow button SHALL NOT be displayed
- **AND** no error SHALL be thrown

#### Scenario: Follow prompt for unauthenticated user

- **WHEN** an unauthenticated user opens any concert sheet
- **THEN** no follow button SHALL be displayed, since the Concerts view is not offered to a guest
- **AND** `FollowService.Follow` SHALL NOT be called

#### Scenario: No follow button for already-followed artist

- **WHEN** the fan opens the concert sheet for a concert in the Concerts view
- **AND** the concert's artist is already followed
- **THEN** the follow button SHALL NOT be displayed

### Requirement: The Follow button's label and state in the concert sheet

The concert sheet's follow action SHALL read 「Follow」 in both locales, stand out as the header's only filled button, and change to 「Following」 once the follow is saved. A long artist name SHALL wrap while the button keeps its size.

#### Scenario: Follow action from detail sheet

- **WHEN** the fan taps 「Follow」 in the concert sheet
- **THEN** `FollowService.Follow` SHALL be called
- **AND** the button SHALL read 「Following」
- **AND** the Discovery Orb absorption animation SHALL NOT play (the bubble field and its orb are not shown while the Concerts view is)

#### Scenario: Long artist name

- **WHEN** the concert's artist name does not fit on one line beside the button on a 320 px wide screen
- **THEN** the name wraps onto more lines and the 「Follow」 button keeps its size and stays on the right of the name

### Requirement: Bottom Sheet Custom Element
The system SHALL provide a `<bottom-sheet>` custom element as the single dialog primitive for all overlay content, promoted to the Top Layer via a **non-modal `popover="manual"`** element (NOT `<dialog>.showModal()`), with CSS scroll-snap dismiss via an internal scroll container. Because a `popover` is non-modal, the CE SHALL manage focus-trap, background `inert`, the Escape key and the platform's close request itself.

#### Scenario: Basic open/close via bindable
- **WHEN** `<bottom-sheet open.bind="isOpen">` has `open` set to `true`
- **THEN** the CE SHALL call `showPopover()` on the popover element (via `ref`)
- **AND** the popover SHALL be promoted to the Top Layer
- **AND** the CE SHALL set the rest of the document `inert` and move focus into the sheet body
- **AND** the sheet-body SHALL be visible at the bottom of the viewport via the CSS `initial-snap` animation (no JS `scrollTo` required on open)
- **WHEN** `open` is set to `false`
- **THEN** the CE SHALL scroll `.scroll-area` to the closed snap stop (the dismiss zone) and SHALL call `hidePopover()` only after the `IntersectionObserver` reports the sheet body has left the viewport

#### Scenario: Open bound to true at component creation time
- **WHEN** `open` is bound to `true` at initial bind time (before `attached()`)
- **AND** `openChanged(true)` is called during the `binding` phase
- **THEN** `showPopover()` SHALL be called but MAY fail silently if the popover ref is not yet resolved
- **AND** the error SHALL be caught and suppressed (matching the existing `hidePopover()` try-catch pattern)
- **AND** the sheet SHALL retry opening once it is attached if it was requested open before attachment after the popover ref is initialized
- **AND** the sheet SHALL open successfully at `attached()` time

#### Scenario: DOM structure
- **WHEN** the sheet is rendered
- **THEN** the CE host (`<bottom-sheet>`) SHALL contain a native `<dialog popover="manual">` element as the Top-Layer host
- **AND** the popover host SHALL have an accessible name (`aria-label` or `aria-labelledby`) and SHALL carry `aria-modal="true"`; the `<dialog>` element gives it the dialog role without an explicit `role` attribute
- **AND** the internal DOM SHALL be `[popover] > .scroll-area > .dismiss-zone + sheet-surface > section.sheet-body`, where the `sheet-surface` element is a block box that clips its overflow (`display: block; overflow: clip`) and serves as the clipping box of the entry slide, and the sheet body inside it snaps as the scroll area's descendant
- **AND** `.scroll-area` SHALL be a `<div>` element serving as the scroll-snap container (`overflow-y: auto`, `scroll-snap-type: y mandatory`, `block-size: 100svh`, `overscroll-behavior: none`)
- **NOTE** `.scroll-area` MUST use viewport-relative height (`100svh`, not `100%`) because percentage block-size does not resolve against the popover's fixed-position height inside the Top Layer — the scroll container would expand to content size, preventing overflow and disabling scroll-snap. `svh` (not `dvh`/`vh`) is used so the height does not jump when the iOS Safari address bar resizes mid-swipe.
- **AND** `.sheet-body` SHALL be a `<section>` element (semantic content container) with `contain: layout`
- **AND** the `::backdrop` pseudo-element SHALL belong to the popover host

#### Scenario: Background inert and focus trap
- **WHEN** the sheet is open
- **THEN** the CE SHALL make all content outside the popover `inert` (not focusable, not reachable by Tab or assistive technology), except an element marked `data-over-sheets` (see "An element marked over-sheets stays interactive")
- **AND** keyboard focus SHALL be trapped within the sheet until it closes
- **NOTE** Because `popover` (unlike `<dialog>.showModal()`) does not provide `inert` or a focus trap natively, the CE SHALL apply `inert` itself while open and remove it on close. It SHALL set `inert` on the siblings of each ancestor of the popover, up to `<body>`, except the siblings that carry `data-over-sheets`. An `inert` ancestor makes everything inside it inert, so a `data-over-sheets` element MUST itself be such a sibling (a sibling of the popover or of one of its ancestors): the CE does not look inside the other siblings, and one nested in a sibling stays inert with it.

#### Scenario: An element marked over-sheets stays interactive
- **WHEN** the sheet is open and an element that is a sibling of the popover, or of one of its ancestors, carries the `data-over-sheets` attribute
- **THEN** the CE SHALL NOT make that element `inert`, and SHALL leave its descendants interactive
- **AND** an element nested inside any other sibling is outside this scenario: it stays `inert` with that sibling, so a `data-over-sheets` element MUST be mounted as such a sibling
- **AND** the app shell's snack bar and every `<confirm-dialog>` SHALL be mounted as such a sibling and carry the attribute: a snack shows above an open sheet and its action must stay pressable, and a confirmation is asked over the sheet
- **NOTE** A modal `<dialog>` inside an `inert` ancestor is `inert` as well, so a `<confirm-dialog>` mounted beside a sheet (the concert sheet asks a guest to sign up) could not be pressed once Chromium 160 applied the ancestor's `inert` to it. `<confirm-dialog>` sets the attribute on its own host, so no screen has to remember it.

#### Scenario: Layout stability with dynamic sheet content
- **WHEN** content inside `.sheet-body` changes layout (e.g., a checkbox is checked, an element toggles `display`)
- **THEN** `.sheet-body` SHALL remain at the bottom of the viewport
- **AND** `.scroll-area` SHALL NOT be displaced from its rendered position
- **NOTE** This is enforced by `contain: layout` on `.sheet-body`. Without it, Chromium's scroll-snap re-evaluation inside a Top-Layer container incorrectly offsets `.scroll-area` by `-scrollTop` pixels when a child layout change triggers a re-snap. This is a Chromium rendering bug. `contain: layout` prevents child layout changes from propagating to `.scroll-area`. When Chromium fixes this bug, `contain: layout` MAY be removed — the regression guard is the artist-filter chip-check E2E test.

#### Scenario: Initial snap animation
- **WHEN** the popover opens (`showPopover()`)
- **THEN** `.scroll-area` SHALL run an `initial-snap` CSS animation (`0.01s`, `animation-fill-mode: backwards`)
- **AND** during the animation, `--_snap-align` SHALL be `none`, disabling dismiss-zone's scroll-snap-align
- **AND** `.sheet-body` (`scroll-snap-align: end`) SHALL be the only active snap target
- **AND** the browser SHALL snap to `.sheet-body` on open
- **AND** after the animation completes, dismiss-zone snap SHALL restore to its CSS-determined value
- **AND** no JavaScript `scrollTo()` or `requestAnimationFrame` SHALL be required on open in browsers that support the keyframe hack
- **NOTE** The cross-browser `initial-snap` keyframe hack is retained deliberately. The declarative `scroll-initial-target: nearest` alternative is Chromium-only (unsupported in Safari and Firefox as of 2026-08) and not Baseline; it SHALL replace the keyframe hack only after it reaches Baseline.

#### Scenario: Scroll-snap dismiss
- **WHEN** the sheet is open and `dismissable` is `true`
- **THEN** `.scroll-area` SHALL have `data-dismissable="true"`
- **AND** the dismiss zone SHALL have `scroll-snap-align: var(--_snap-align, start)` (active after the initial-snap animation)
- **AND** swiping down (physical gesture: finger moves downward, scrollTop decreases) SHALL scroll toward the dismiss zone at the top
- **AND** `overscroll-behavior: none` SHALL prevent the dismiss swipe from chaining into page scroll

#### Scenario: Non-dismissable mode
- **WHEN** `dismissable` is `false`
- **THEN** the popover SHALL be opened with `showPopover()` and the CE SHALL keep the background `inert` for the sheet's whole lifetime (modal-like blocking)
- **AND** the CE SHALL suppress the Escape close request (the `keydown` Escape handler SHALL NOT close it), and there SHALL be no tap-outside close
- **AND** `.scroll-area` SHALL have `data-dismissable="false"`
- **AND** the dismiss zone SHALL remain in the DOM with `aria-hidden="true"` (required for the `initial-snap` animation pattern)
- **AND** CSS SHALL set `.dismiss-zone` to `scroll-snap-align: none` and `pointer-events: none` via `.scroll-area:not([data-dismissable="true"]) .dismiss-zone`
- **AND** `.sheet-body` SHALL be the only active snap target, ensuring the sheet body is visible on open

#### Scenario: Dismissable mode with close-request dismiss (ESC / Android back)

- **WHEN** `dismissable` is `true` (default)
- **THEN** pressing Escape (desktop) SHALL close the sheet, handled by a CE `keydown` listener, which SHALL initiate the scroll-to-closed-stop dismiss, set `open` to `false` and dispatch `sheet-closed`

#### Scenario: Handle bar rendering
- **WHEN** the sheet is open
- **THEN** a handle bar (32 px wide, 4 px tall, fully rounded) SHALL be rendered at the top of the sheet body, in the middle of a 48 px tall area
- **AND** the handle bar SHALL be in the `on-surface-variant` color role

#### Scenario: Sheet body structure
- **WHEN** the sheet is rendered
- **THEN** the sheet body (`<section>`) SHALL have the extra-large shape (28 px) on its top corners
- **AND** its background SHALL be the `surface-container` color role
- **AND** it SHALL cast the level 1 elevation shadow
- **AND** it SHALL be at most 640 px wide
- **AND** `max-block-size` SHALL be `90svh`
- **AND** overflow-y SHALL be `auto` for scrollable content
- **AND** `contain` SHALL be `layout` (layout containment boundary — see layout stability scenario)

#### Scenario: Slotted content
- **WHEN** content is placed inside `<bottom-sheet>`
- **THEN** it SHALL be projected via `<au-slot>` into the sheet body below the handle bar

#### Scenario: Focus management
- **WHEN** the sheet opens
- **THEN** the CE SHALL move focus into the sheet body and trap it there while open (CE-managed, since `popover` provides no native focus trap)
- **WHEN** the sheet closes
- **THEN** focus SHALL return to the element that was focused before the sheet opened

#### Scenario: Detach cleanup
- **WHEN** the CE is detached from the DOM while the sheet is open
- **THEN** all event listeners and observers (`.dismiss-zone` click, the Escape `keydown` listener and the `IntersectionObserver`) SHALL be removed / disconnected
- **AND** `hidePopover()` SHALL be called on the popover
- **AND** any background `inert` applied by the CE SHALL be removed
- **AND** no memory leaks SHALL occur

### Requirement: An IntersectionObserver drives the bottom sheet's open and closed state
The `<bottom-sheet>` element's open/closed lifecycle SHALL be driven by an `IntersectionObserver` on the sheet body as the single source of truth: all dismiss paths (swipe, tap-outside, ESC, Android back, programmatic) converge in its callback.

#### Scenario: Responsive swipe-down dismiss detection
- **WHEN** the user swipes the sheet down so the sheet body scrolls off the viewport (the dismiss zone becomes the settled snap target)
- **THEN** the CE SHALL detect the dismiss via an `IntersectionObserver` observing the sheet body's visibility within the popover
- **AND** on the sheet body leaving the viewport (no more than 10% of it still visible) the CE SHALL call `hidePopover()`, set `open` to `false`, and dispatch `sheet-closed`
- **AND** dismiss detection SHALL NOT depend on any `scrollTop / maxScroll` ratio threshold, nor on committing `close()` on the `scrollsnapchange` event
- **NOTE** The `IntersectionObserver` fires regardless of how the sheet moved (user swipe, programmatic close scroll, or snap settle), so every dismiss path converges in one callback. This replaces the prior `scrollsnapchange` + scroll-ratio detection.

#### Scenario: Early close on pointerup at dismiss threshold
- **WHEN** the user lifts their pointer (`pointerup`) at any scroll position
- **THEN** the CE SHALL NOT close the sheet based on a `scrollTop / maxScroll` ratio threshold
- **AND** the prior `pointerup` (`scrollTop/max < 0.25`) and `scrollend` (`scrollRatio < 0.1`) early-close heuristics SHALL be removed
- **AND** the CE SHALL NOT set `pointer-events: none` on `.scroll-area` to prevent bounce-back
- **NOTE** These heuristics and the pointer-events lock are unnecessary under the scroll-to-closed-stop + `IntersectionObserver` model: the dismiss is the scroll itself and no premature `close()`/`hidePopover()` is committed mid-gesture, so there is nothing to lock against. (Title retained for spec-delta continuity; behavior is the removal of the heuristic.)

#### Scenario: Dismiss detection ignores programmatic and initial-snap scroll
- **WHEN** the sheet opens and the `initial-snap` sequence (or any programmatic scroll) momentarily rests the scroll position on the dismiss zone before settling on `.sheet-body`
- **THEN** the CE SHALL NOT dismiss the sheet
- **AND** dismiss SHALL be honored only once the sheet has settled on `.sheet-body` and the sheet body subsequently leaves the viewport, with no more than 10% of it still visible (guarded by the just-opened guard)
- **NOTE** This prevents the iOS/WebKit "flash then close" defect, where the programmatic re-snap trace (scroll ratio `1 → 0`) was previously misread as a user swipe-to-dismiss by scroll-ratio heuristics.

#### Scenario: Fallback dismiss detection where scrollsnapchange is unsupported
- **WHEN** the engine does not support `scrollsnapchange` (e.g., Firefox)
- **THEN** dismiss detection SHALL still function unchanged, because the `IntersectionObserver` (not `scrollsnapchange`) is the single primary detection mechanism across all engines
- **AND** no `scrollend`/`pointerup` scroll-ratio fallback SHALL be required
- **NOTE** By making `IntersectionObserver` the primary path rather than a fallback, the CE removes the engine-specific detection branching that previously distinguished Chromium (`scrollsnapchange`) from other engines.

#### Scenario: Just-opened dismiss guard
- **WHEN** the sheet has just been opened (during the open transition / before it has settled on `.sheet-body`)
- **THEN** the CE SHALL suppress any dismiss signal, so the sheet cannot close itself before the user interacts
- **AND** the guard SHALL release once the sheet has settled on `.sheet-body`

#### Scenario: Tap-outside dismiss
- **WHEN** the sheet is open and `dismissable` is `true`
- **AND** the user taps/clicks the dimmed area above the sheet body (the `.dismiss-zone`)
- **THEN** the CE SHALL scroll to the closed snap stop, and on the resulting off-screen detection set `open` to `false`, call `hidePopover()`, and dispatch `sheet-closed`
- **NOTE** Tap-outside is implemented as a `click` handler on the `.dismiss-zone` element. Native popover light-dismiss is intentionally disabled by using `popover="manual"` (auto light-dismiss would also fire mid-swipe). Under full-viewport coverage the sheet-body occludes most of the surface, so the explicit `.dismiss-zone` click handler is the reliable tap-outside path.
- **WHEN** `dismissable` is `false`
- **THEN** the `.dismiss-zone` tap SHALL NOT close the sheet

#### Scenario: Sheet closed event
- **WHEN** the user closes the sheet (ESC, tap-outside, scroll-snap swipe)
- **THEN** the CE SHALL dispatch a `sheet-closed` CustomEvent with `bubbles: true`
- **AND** the parent component SHALL respond by setting `open` to `false`
- **WHEN** the parent sets `open` to `false` itself (including a back navigation handled by a consumer that owns a history entry)
- **THEN** the CE SHALL close without dispatching `sheet-closed`, so the parent's response to that event cannot loop, and SHALL dispatch `sheet-hidden` once the sheet has finished closing, so a parent that opens another sheet next can wait for it

### Requirement: A bottom sheet's dismiss scroll is its close animation
Dismissing a `<bottom-sheet>` SHALL be performed by scrolling its scroll container to the closed snap stop; the popover SHALL be hidden (`hidePopover()`) only after the observer confirms the sheet has left the viewport, so the dismiss scroll itself is the (native, momentum-driven, interruptible) close animation.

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
- **NOTE** Because no `close()` is committed mid-gesture and there is no separate opacity/`overlay` fade competing with the scroll, reversing the gesture is honored as ordinary direct manipulation rather than being overridden — eliminating the prior bounce-back defect. (Title retained for spec-delta continuity; the mechanism changes from a pointer-events lock to not committing a premature close.)

#### Scenario: Close animation completes within 160ms
- **WHEN** the sheet is dismissed by any mechanism (swipe, tap-outside, ESC, Android back, programmatic)
- **THEN** the visible close SHALL be the scroll of `.scroll-area` to the closed snap stop, coupled with the scroll-driven backdrop fade
- **AND** `hidePopover()` SHALL be called only after the `IntersectionObserver` confirms the sheet body has left the viewport, so the slide-out is fully visible
- **AND** the CE SHALL NOT rely on a fixed-duration opacity/`overlay allow-discrete` fade decoupled from the scroll to perform the close
- **NOTE** Title retained for spec-delta continuity; the close is now the dismiss scroll (native momentum, honoring `prefers-reduced-motion`), not a fixed 160ms fade. The prior 160ms `--_duration` fade is removed.

#### Scenario: Gesture-coupled backdrop fade
- **WHEN** the browser supports scroll-driven animations (`@supports (animation-timeline: scroll())`)
- **THEN** the `::backdrop` opacity (and its blur) SHALL be driven by the `.scroll-area` scroll position via `animation-timeline: scroll()`, so the backdrop fades as the user swipes the sheet toward the dismiss zone and is fully cleared by the dismiss threshold
- **WHEN** the browser does NOT support scroll-driven animations (e.g., Firefox)
- **THEN** the `::backdrop` SHALL fall back to an opacity `transition` on open/close (the prior behavior)

#### Scenario: Close animation completes within 160ms (legacy duration removed)
- **WHEN** `prefers-reduced-motion: reduce` is NOT active
- **THEN** the dismiss scroll SHALL use `scroll-behavior: smooth` for the slide-out
- **WHEN** `prefers-reduced-motion: reduce` is active
- **THEN** the close SHALL resolve instantly (jump-scroll), with no smooth animation
- **NOTE** This scenario documents the replacement of the fixed 160ms `--_duration` close fade; the perceived close latency is now bounded by the native smooth-scroll settle, not a CSS transition duration.

#### Scenario: Reduced motion
- **WHEN** `prefers-reduced-motion: reduce` is active
- **THEN** the sheet SHALL fade in over at most 100 ms with no movement, and the close SHALL resolve at once, with no smooth dismiss scroll animation
- **AND** the scroll-driven backdrop fade SHALL likewise clear at once on close

### Requirement: A bottom sheet answers the back gesture in exactly one way
The `<bottom-sheet>` element SHALL take an `owns-history` attribute, `false` by default. A consumer that keeps a history entry of its own for the sheet (one that closes the sheet on `popstate`) SHALL set it to `true`, and no `CloseWatcher` SHALL be held while that sheet is on top, so that each sheet answers the back gesture in exactly one way.

#### Scenario: Back gesture closes the sheet

- **WHEN** a dismissable sheet is open and the fan makes Android's back gesture, in a browser with `CloseWatcher`
- **THEN** the sheet closes, `sheet-closed` is dispatched and the fan stays on the same page
- **AND** one `CloseWatcher` serves all open sheets, for the sheet on top, so no consumer handles the gesture itself

#### Scenario: Back over two sheets

- **WHEN** a sheet is open over another, the upper one opened without a tap (an error sheet), and the fan makes the back gesture once
- **THEN** only the sheet on top answers it, and the sheet below stays open

#### Scenario: Back on a sheet that must be answered

- **WHEN** a sheet with `dismissable` set to `false` is open and the fan makes the back gesture
- **THEN** the sheet stays and the fan stays on the same page

#### Scenario: Back on a sheet with its own history entry

- **WHEN** the consumer sets `owns-history`, as the concert sheet does where it puts its URL in the history
- **THEN** no `CloseWatcher` is held while it is on top, and going back closes the sheet through the consumer's `popstate` handling, which sets `open` to `false` so that the sheet dispatches `sheet-hidden` and not `sheet-closed`

#### Scenario: History integration
- **WHEN** the sheet opens
- **THEN** a history entry SHALL NOT be pushed by the CE itself
- **AND** consuming components MAY manage history state independently via `open` binding
- **AND** a consuming component that keeps a history entry of its own for the sheet SHALL set `owns-history`, as the requirement above says

### Requirement: Artist-selection bottom sheet

A bottom sheet SHALL allow the user to select one or more followed artists as a filter. A "全て解除" (Clear all) button SHALL appear beside the sheet title and allow the user to deselect all pending selections across every facet in the sheet before confirming. The sheet's title SHALL be the bottom sheet's own heading (see "Sheet heading"), with the "全て解除" button at the end of the heading row.

#### Scenario: Opening the bottom sheet

- **WHEN** the user activates the filter item in the action menu
- **THEN** the bottom sheet SHALL open listing the followed artists (that have upcoming concerts) as selectable chips
- **AND** the launcher panel SHALL close as the sheet opens

#### Scenario: Pre-selecting current filter
- **WHEN** the bottom sheet opens while a filter is already active
- **THEN** the currently filtered artists SHALL be pre-selected (chips in selected state)

#### Scenario: Clear all pending selections
- **WHEN** one or more chips are in the pending-selected state (in any facet)
- **THEN** the "全て解除" button SHALL be enabled
- **WHEN** the user taps "全て解除"
- **THEN** all pending selections across every facet SHALL be cleared (chips return to unselected state)
- **AND** the change SHALL NOT be applied until the user confirms

#### Scenario: Clear all button disabled when nothing selected
- **WHEN** no chips are in the pending-selected state in any facet
- **THEN** the "全て解除" button SHALL be disabled

#### Scenario: Confirming selection
- **WHEN** the user selects artists and taps the confirm button
- **THEN** `filteredArtistIds` SHALL be updated to the selected set
- **THEN** the bottom sheet SHALL close

#### Scenario: Confirming empty selection
- **WHEN** the user deselects all artists (or taps "全て解除") and confirms
- **THEN** the filter SHALL be cleared (equivalent to no filter)

#### Scenario: Sheet snaps flush to viewport bottom
- **WHEN** the filter bottom sheet opens
- **THEN** the sheet body SHALL be snapped flush to the bottom of the viewport via `scroll-snap-align: end` on `.sheet-body`
- **AND** the section content height SHALL be correctly reported to the scroll container (no `fieldset`/`legend` height anomalies)

### Requirement: Each artist chip counts upcoming concerts and orders the list

Each artist chip SHALL be prefixed with the number of that artist's upcoming concerts in the loaded timetable set. The artist chips SHALL be ordered by that concert count descending (ties broken by artist name ascending), and artists with zero upcoming concerts SHALL NOT be listed.

#### Scenario: Artist chip shows upcoming-concert count
- **WHEN** an artist chip is rendered
- **THEN** it SHALL display the count of that artist's upcoming concerts in the loaded timetable set as a prefix to the artist name

#### Scenario: Chips ordered by concert count descending
- **WHEN** the artist chips are listed
- **THEN** they SHALL be ordered by upcoming-concert count descending
- **AND** ties SHALL be broken by artist name ascending

#### Scenario: Zero-concert artists hidden
- **WHEN** a followed artist has no upcoming concerts in the loaded timetable set
- **THEN** that artist SHALL NOT appear in the chip list

#### Scenario: Counts stable while filtering
- **WHEN** the user toggles an artist or journey selection
- **THEN** the per-artist counts SHALL remain computed over the full unfiltered loaded set (they SHALL NOT drop as the active filter narrows the highway)

### Requirement: Artists are filter chips in labelled lists

Artists SHALL be presented as Material 3 filter chips. Each facet's chip list SHALL carry `aria-labelledby` referencing that facet's heading. `role="group"` SHALL NOT be applied to the `<ul>` element as it overrides the native `list` role and causes screen readers to lose item count information.

#### Scenario: Chip selected state
- **WHEN** the user taps an artist chip
- **THEN** the chip SHALL display a leading checkmark and the `secondary-container` fill to indicate selection

### Requirement: Top-layer Popover Text Color Inheritance

All popover and dialog elements promoted to the browser's top-layer SHALL inherit the application's text color. The global CSS layer SHALL set the `on-surface` color role on `:where([popover], dialog)` to prevent top-layer elements from inheriting the browser-default `color: black` from `<html>`.

#### Scenario: Bottom-sheet text is readable on dark background

- **WHEN** a `bottom-sheet` component opens as a popover in the top-layer
- **THEN** all text inside the bottom-sheet SHALL inherit the `on-surface` color role (near-white)
- **AND** the text SHALL be readable against the dark sheet background (the `surface-container` color role)

#### Scenario: Global rule uses zero specificity

- **WHEN** the global CSS sets `color` on popover/dialog elements
- **THEN** the rule SHALL use `:where()` pseudo-class for zero specificity
- **AND** any block-level CSS rule SHALL be able to override the color without specificity conflicts

### Requirement: Sheet heading

A bottom sheet with a heading SHALL show it directly below the handle bar, in the title-large style with 24 px of space at both ends, and SHALL name the sheet for assistive technology with that heading. A sheet SHALL NOT draw a heading of its own. An action that applies to the whole sheet, such as 全て解除, MAY sit at the end of the heading row.

#### Scenario: Sheet with a heading

- **WHEN** the Concerts view's filter sheet opens
- **THEN** エリアと期間 is shown below the handle bar in the title-large style, and the sheet's accessible name is エリアと期間

#### Scenario: Space below the heading

- **WHEN** a sheet shows a heading above its content
- **THEN** there is 16 px of space between the heading and the content

#### Scenario: Sheet without a heading

- **WHEN** a sheet has no heading
- **THEN** its content starts directly below the handle bar area, and the sheet is still named for assistive technology

### Requirement: The sheet rises from the bottom edge on entry

A bottom sheet SHALL enter by moving up from below the bottom edge of the screen into its resting place over the `md.sys.motion.duration.medium4` duration (400 ms) with the `md.sys.motion.easing.emphasized-decelerate` easing, and SHALL NOT fade in. The close stays the dismiss scroll described in "Close animation completes within 160ms". Under reduced motion the sheet fades in over at most 100 ms, with no movement.

#### Scenario: The sheet enters by moving, not by fading

- **WHEN** a bottom sheet opens
- **THEN** the sheet starts one sheet-height below its resting place and moves to it
- **AND** its opacity is 1 from the first frame

#### Scenario: Entry under reduced motion

- **WHEN** a bottom sheet opens while `prefers-reduced-motion: reduce` is active
- **THEN** the sheet is at its resting place in the first frame and fades in over at most 100 ms

### Requirement: A bottom sheet's backdrop on entry

The backdrop of a sheet that cannot be dismissed, and of any sheet in a browser without scroll-driven animations, SHALL fade in over the `md.sys.motion.duration.medium4` duration (400 ms); a dismissable sheet's backdrop follows the scroll position.

#### Scenario: Backdrop of a sheet that cannot be dismissed

- **WHEN** a bottom sheet with `dismissable` set to `false` opens
- **THEN** its backdrop fades in over 400 ms

### Requirement: A long artist name on a filter chip is truncated

An artist chip in the filter sheet SHALL NOT be wider than its row. A name longer than the room it has SHALL end in an ellipsis instead of running past the chip or the sheet (M3 chips: avoid labels longer than 20 characters; an artist's name cannot be shortened, so it is truncated), and the chip's checkbox SHALL keep the whole name as its accessible name.

#### Scenario: A long artist name is truncated

- **WHEN** the filter sheet lists an artist whose name is longer than a row on a 320 px phone
- **THEN** the chip stays inside the row and the name ends in an ellipsis
- **AND** the chip's checkbox is named with the whole name

### Requirement: Follow CTA at the limit

When the fan already follows as many artists as their plan allows, tapping 「Follow」 in the concert sheet SHALL NOT follow the artist and SHALL open the follow-limit sheet for that artist; when the server refuses the follow because the fan is at the limit, the button SHALL read 「Follow」 again and the same sheet SHALL open; when the server refuses it because the fan has newly followed 50 artists today, the button SHALL read 「Follow」 again and a snack SHALL say 「今日フォローできるのは50組までです。明日またお試しください。」

#### Scenario: Fan at the limit taps Follow

- **WHEN** a LIVE HOUSE fan who follows 30 artists taps 「Follow」 in the concert sheet
- **THEN** the button still reads 「Follow」 and the follow-limit sheet opens

#### Scenario: Daily cap reached

- **WHEN** the server refuses the follow because the fan has newly followed 50 artists today
- **THEN** the button reads 「Follow」 again and the daily-cap snack is shown

### Requirement: A sheet opens at its full height

When a sheet opens, it SHALL rise to a position that shows its whole body: that position SHALL NOT be reached by an animated scroll, which can stop short and leave the sheet cut off. A swipe down on an open dismissable sheet SHALL close it, so that no unseen sheet stays over the page and takes the next tap.

#### Scenario: Whole sheet shown on open

- **WHEN** a sheet opens
- **THEN** it is scrolled to show its whole body from the first frame, without an animated scroll

### Requirement: The sheet on top is the one in use

A sheet MAY open while another is open, as the follow-limit sheet does over the concert sheet. The sheet opened last SHALL be on top, and only it SHALL take taps, focus, the Escape key and the back gesture; the sheets below and the page SHALL be inert until it closes, and then the next sheet SHALL be usable again.

#### Scenario: Sheet opened over another sheet

- **WHEN** a second sheet opens while a sheet is open
- **THEN** the controls of the second sheet work, those of the first take no focus, and Escape closes only the second
