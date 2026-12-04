## Why

The shared snack bar ends a snack with its own hand-made protocol instead of Aurelia's lifecycle: the bar sets `leaving`, the item waits for its exit motion, dispatches `snack-exited` from a promise continuation, and only then does the bar remove it. A swipe is judged by an IntersectionObserver while the swipe scroller is still moving, so a snack can be removed in the middle of its own scroll. In the Storybook CI run this ends in `TypeError: Cannot read properties of undefined (reading 'overrideContext')`: a trusted `scroll` reached the item's event binding after Aurelia had unbound it (nightly 2026-12-01, the runs of frontend#1186; the diagnostic frontend#1191 recorded one `addEventListener`, one matching `removeEventListener` inside the `snack-exited` handler, and a `scroll` created in the same millisecond that still reached the binding). The same can happen to a fan who swipes a snack away.

## What Changes

- A snack's exit motion runs in the item's `detaching` lifecycle hook, which returns the motion's completion, as the Aurelia documentation recommends for exit animations. Aurelia then removes the snack's DOM and unbinds it in its own order. The `leaving` bindable and the `snack-exited` event that carried the end of the motion back to the bar are removed; the bar only changes which snack is shown.
- A swipe dismisses the snack once the swipe has come to rest away from its place (`scrollend`), not while it still moves; the IntersectionObserver goes.
- The display-time rules (hold, hover, focus and scroll pause the timer; it resumes with the time left) move into a class with no DOM, unit-tested on their own.
- The frontend's `AGENTS.md` gains the rule that a component's entry and exit motion runs in `attaching` and `detaching`, returning the animation's completion.

What a fan or a member sees does not change: one snack at a time in publish order, the next one after the previous exit has ended, the same durations, a swipe past half dismisses, reduced motion fades over at most 100 ms.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `components/infrastructure/fan/web/global/snack-bar`: "A horizontal swipe dismisses a snack" states that a swiped snack is dismissed once the swipe has come to rest, and that it leaves without an error.

The organizer console's `components/infrastructure/organizer/web/global/snack-bar` uses the same component; none of its requirements change.

## Impact

- frontend: `shared/ui/snack-bar/` (`snack-item.ts`, `snack-item.html`, `snack-bar.ts`, `snack-bar.html`, their unit specs and `snack-bar.stories.ts`), a new display-timer module there, and `AGENTS.md`. Used by the fan app and the organizer console.
- No proto, backend or infrastructure change.
