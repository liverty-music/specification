## Context

See proposal.md for why. The shared snack bar lives in `frontend/shared/ui/snack-bar/` and is used by the fan app and the organizer console.

Today a snack ends like this:

1. Any dismiss goes through `snack.handle.dismiss()`; `SnackBar.dismiss` sets `leaving = true`, bound to the shown `<snack-item>`.
2. `SnackItem.leavingChanged` runs `leave()`: it calls `hidePopover()`, awaits `getAnimations()`'s `finished`, then dispatches `snack-exited`.
3. `SnackBar.onExited` empties `snacks`; `repeat.for` deactivates the row, and Aurelia removes the DOM and unbinds it.

So the end of a snack's life is decided in step 3, inside a promise continuation, by a custom event; the bar and the item each keep a state (`leaving`, `snacks`) that the event keeps in step. A swipe is a horizontal scroll with mandatory scroll snapping; `observe()` runs an IntersectionObserver on the surface and `updateVisibility` dismisses once less than 10% of it is visible, which happens while the snap is still moving.

Aurelia version: `aurelia` 2.0.0-rc.2, the newest release on npm (`latest` and `rc` tags). In it, `Repeat._applyIndexMap` awaits the deactivation of deleted rows before creating new rows within one collection change, but a collection change made while a deletion is still pending is applied at once (the source carries `TODO(fkleuver): add logic to the controller that ensures correct handling of race conditions`). The documentation's "Asynchronous Row Lifecycles" ("When a row's activation or teardown returns a Promise, Aurelia finishes that list update before beginning the next one", docs.aurelia.io templates/repeats-and-list-rendering) describes behaviour that rc.2 does not have yet.

## Goals / Non-Goals

**Goals:**
- Aurelia's lifecycle owns the order "exit motion, then DOM removal, then unbind"; no snack is removed from a custom-event handler.
- A swiped snack is removed only after its swipe scroller has come to rest.
- The display-time rules are unit-tested without a DOM.

**Non-Goals:**
- Any change a fan or a member can see: queue order, one-at-a-time, durations, motion, reduced motion, placement.
- Patching Aurelia. Whether `ListenerBinding.handleEvent` should ignore an event after `unbind` is a question for upstream, raised separately if the error survives this change (see Risks).

## Decisions

### D1. The exit motion runs in `detaching`

`SnackItem.detaching()` stops the timer, calls `hidePopover()` and returns `Promise.all(host.getAnimations().map(a => a.finished))` (a cancelled animation's rejection is caught, as today). Aurelia awaits it before removing the DOM, and runs `unbinding` after it (docs.aurelia.io components/component-lifecycles: `detaching` "awaits before DOM removal"; developer-guides/animation: "Return animation promises from `attaching` and `detaching`", "Animating List Items" shows the same for a `repeat.for` row). The CSS transitions on `:popover-open` stay as they are; only who waits for them moves.

The `leaving` bindable, `leavingChanged`, `leave()`, the `snack-exited` event and `SnackBar.onExited` are removed. Dismissing the shown snack becomes `snacks = []` in the bar.

Alternative kept as is: the current event round trip. Rejected: two state machines kept in step by an event is what put the removal inside a promise continuation.

### D2. The bar waits for the previous exit through one DOM event

Because rc.2 applies a collection change made during a pending row deletion at once, the bar must not show the next snack until the previous exit has ended (spec "A second snack waits"). `detaching()` dispatches `snack-leaving` on its host, synchronously and before it returns, with `detail: { done }` where `done` is the promise it returns. The bar binds it with `snack-leaving.trigger` and keeps the latest `done`; `showNext` shows the next snack only after it settles. More exactly, in the task after it settles: once `done` settles, Aurelia still removes the row's DOM and unbinds it in promise continuations, and a change to `snacks` made among them fails in rc.2 with AUR0814 ("number of views != number of items"), as the `Queue` story showed during implementation. Those continuations are all microtasks, so a `setTimeout(0)` after `done` starts after they have run.

This follows the repository rule that a child tells its parent with a DOM event bound by `.trigger` (`AGENTS.md` "Aurelia 2 Conventions"). The event only reports that an exit has started and when it ends; it no longer decides when the snack is removed.

Alternatives: replacing `snacks` with `[next]` in one assignment (rc.2 then awaits the deletion first) covers only the case where the next snack is already waiting, not one published during the exit; waiting on a fixed duration is the guess this repository removed elsewhere. When an Aurelia release implements the documented row queueing, D2 can go; the event is the only part of this design that exists for rc.2.

### D3. A swipe is judged at `scrollend`

`onScrollEnd()` measures how much of the surface is still inside the swipe scroller (the same ratio the observer reported) and dismisses when it is at most `SWIPED_OUT_RATIO` and the fan touched or scrolled the snack. Scroll snapping is mandatory, so the scroller comes to rest either at the centre (short swipe) or at a gutter (past half). `observe()`, the IntersectionObserver and `updateVisibility` are removed; the ratio is computed by a pure function from the two rectangles so it can be unit-tested.

Alternative: keep the observer and defer the dismiss to the next `scrollend`. Rejected: two signals for one decision.

### D4. The display timer is a class without DOM

A `DisplayTimer` (in `shared/ui/snack-bar/`) holds the remaining time and the reasons that pause it (held, hovered, focused, scrolling), with `pause(reason)`, `resume(reason)`, `start(ms)` and `stop()`, and calls back when the time runs out. It takes the clock and the timer functions in its constructor so unit specs drive it with fake timers. `SnackItem` maps its DOM events to these calls: `scroll` after the fan touched or scrolled the snack pauses for "scrolling", `scrollend` resumes it (after D3's check, so a snack that came to rest at the side is dismissed, not resumed). The rules are those of "A snack waits while the fan is reading or using it" and "A horizontal swipe dismisses a snack", whose delta states the scrolling pause that the current code already has.

### D5. The rule goes into AGENTS.md

The frontend's "Aurelia 2 Conventions" gain one line: a component's entry and exit motion runs in `attaching` and `detaching` and returns the animation's completion (with the documentation link), and a component is removed because its parent's state changed, never in response to a custom event it dispatches. A custom event may report that an exit has started and when it ends, as `snack-leaving` does for rc.2 (D2); it does not trigger the removal.

## Risks / Trade-offs

- [The CI error may have a cause outside the snack's own timing] The diagnostic showed a `scroll` reaching an unbound binding although the removal matched, and a plain Chromium 156 reproduction (removal during a dispatch, from a microtask, from a nested event, with a popover and smooth scrolling) never delivered to a removed listener. After this change no scroll is in flight when the snack is removed, but the browser-level mechanism is not proven. → The verification task reruns the Storybook job repeatedly; if the error is still seen, report it upstream to Aurelia with the diagnostic's record and decide then.
- [D2 depends on rc.2's repeat behaviour] → Its unit spec asserts that the next snack is not shown before `done` settles, so an Aurelia upgrade that changes the order fails a test instead of showing two snacks.
- [`detaching` also runs when the whole bar is torn down, such as a page change in the organizer console] → The exit motion then plays before the bar's DOM goes, which matches the spec ("stay on screen until its exit motion has ended"); a test checks that a bar torn down with a shown snack resolves.
