## Why

The fan app's brand rules exist only in people's heads and in one agent's local memory. The copy voice the owner set on 2026-11-21 (short, friendly, Discord-like; never ask again what a tap already said; polite text kept on money and settings screens) and the brand look (one dark "stage-lit" theme, magenta, glows) are written in no repository file. A cloud session, the CI reviewer or a session on another machine does not see them, so new screens drift back to explanatory or formal copy and to plain Material 3 looks.

Two deliberate departures from Material 3 also lack the reason next to the code, which frontend `AGENTS.md` ("Designing HTML and CSS: Material Design 3") requires so that a later reader does not "fix" them back: the FAB notch in the navigation bar, and not using `@material/web`.

Separately, frontend `main` CI is red (frontend#1166): two Storybook stories failed on a loaded runner. The triage found no deterministic cause and rejected longer timeouts and retries, which hide failures. The stories wait in ways that depend on runner speed, and that needs a structural fix. A red `main` hides new failures, so it is fixed in this change.

## What Changes

- frontend `AGENTS.md` gains a short section, "Brand expression and copy voice", next to the Material 3 section. It covers:
  - The copy voice and where it applies, including the screens that keep polite text.
  - The labels that stay in English.
  - Which existing strings to compare against.
  - The brand look's rules: the single dark theme, how the brand colours are used, glows, the brand typeface, and surfaces with no M3 counterpart.
- The Material 3 section of frontend `AGENTS.md` states why the app does not use `@material/web`.
- `bottom-nav-bar.css` gets a comment next to the notch rule saying why the bar departs from Material 3.
- The coach-mark story "Link Target" waits for the overlay's own exit transitions to finish instead of polling with a short default timeout.
- The timetable story "Scrolling Up From Restored Date" does less work per run, so its duration no longer depends on the runner's speed. It still checks the same thing.
- No behaviour of the app changes. DESIGN.md / MOTION.md are not adopted: the exploration of 2026-11-30 found that the tokens, the requirements and the lint and Storybook gates already cover what those formats carry.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

None. This change is documentation, code comments and two test fixes. No requirement changes, so `.openspec.yaml` sets `skip_specs: true`. The copy rule "never ask again what a tap already said" is a writing norm for every screen, not a behaviour one test can check. It goes into `AGENTS.md`, not a spec.

## Impact

- frontend: `AGENTS.md`, `src/components/bottom-nav-bar/bottom-nav-bar.css` (comment only), `src/components/coach-mark/coach-mark.stories.ts`, `src/components/timetable-grid/timetable-grid.stories.ts`.
- frontend#1166 is closed on the issue itself once a scheduled `main` run passes; that close-out is not a task of this change.
- The local agent memory `feedback-fan-copy-tone` is replaced by a pointer to `AGENTS.md`, so the rule lives in one place.
- No production effect: the app's code and styles do not change.
