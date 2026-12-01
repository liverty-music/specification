## Context

See proposal.md, Why. This section records only what was found while planning.

- **Copy voice.** The rule is in the local agent memory `feedback-fan-copy-tone`, written after the owner's decision of 2026-11-21. That day the owner also rejected a draft that rewrote 347 strings, mostly purchase, refusal, money and settings text, into the friend voice ("イマイチ"), and chose to change nothing there for now. The strings that set the voice are `welcome.hero` and `timetable.celebration` in `src/locales/ja/translation.json`. The memory says "dashboard celebration", but on `origin/main` the key is `timetable.celebration`.
- **Brand look.** The look is written in pieces but never as one rule an agent reads first:
  - `src/styles/tokens.css`: the single dark "stage-lit" theme, the brand palette, glows, and the darker `primary` role kept apart from `--color-brand-primary`.
  - fan `design-tokens` spec: glows are not elevation, and Righteous is the typeface for display and headline styles.
  - archived change `align-fan-web-with-m3`: brand colours, shapes, typefaces and shadows stay, and so do the surfaces with no M3 counterpart (artist bubbles, celebration, virtual ticket) and the FAB's equalizer glyph.
- **FAB notch.** In `bottom-nav-bar.css`, a mask cuts the notch into the bar's top edge. The comment says how the notch is cut, not why it exists. The reason is a living requirement: the `bottom-nav-bar` spec ("Centre slot and notch around the action menu") requires the centre slot, so the four tabs stay put on every route, and requires the notch, including while the action menu is sunk under a snack bar or a bottom banner, "so that the sunk action menu reads as resting in its socket". In M3, a navigation bar holds no FAB, and the bottom app bar, which once docked one, is no longer recommended (m3.material.io, Toolbars: "replaced with the docked toolbar"). `align-fan-web-with-m3` left the notch in place: its `navigation-bar#n6` keeps the bar at 64 px because the notch is cut from the bar's height (its design.md). The notch is already decided by that requirement; the change only writes the reason next to the code.
- **`@material/web`.** The archived change `adopt-m3-cube-ui-foundation` (design.md, Non-Goals) rejected it: "Neither fits oklch tokens and shadow-root components without a rewrite." Frontend `AGENTS.md` does not say so. Since June 2024 the library has been in maintenance mode, with no further work planned (material-components/material-web discussion #5642).
- **Flaky stories (frontend#1166, run 46334667875).** Two of 1054 tests failed on a slow runner. The triage comment on the issue has the evidence.
  - `coach-mark.stories.ts` "Link Target": the story ends with `waitFor(() => expect(overlayIsGone(canvasElement)).toBe(true))`. That uses `waitFor`'s default timeout of about one second. The overlay first fades its opacity, then takes `display` away (`transition: opacity …, display … allow-discrete` in `coach-mark.css`), so on a slow runner the wait can end before the fade does.
  - `timetable-grid.stories.ts` "Scrolling Up From Restored Date": the story restores to date group 30 of `DEAL_GROUPS`. It then repeats "scroll up 240 px, wait until `settled()`" until the list reaches the top, up to 400 times, and each `settled()` waits at least three frames. It took 34 s against the 30 s test limit. Its neighbour took 18 s in the same run, which shows the runner itself was slow.

## Goals / Non-Goals

**Goals:**
- An agent that edits fan copy or styling reads the voice and brand rules in the same file it already loads, locally, in the cloud and in CI review.
- Every deliberate departure from M3 has its reason next to the code or rule it concerns.
- The two stories pass or fail on what they check, not on how fast the runner is. Neither gets a longer timeout or a retry.

**Non-Goals:**
- Rewriting existing strings. The polite text on purchase, money, refusal and settings screens stays, per the owner's 2026-11-21 decision.
- A light theme, or a change to any token, style or behaviour.
- DESIGN.md or MOTION.md (see proposal.md).
- A spec requirement for the copy voice (see proposal.md, Capabilities).

## Decisions

### D1. The rules go in frontend `AGENTS.md`, not in a skill

Frontend `CLAUDE.md` is a symlink to `AGENTS.md`, so every session that starts in frontend loads it. The CI reviewer runs Claude Code in the repository and loads it too. Copy often changes in passing, inside a feature. A skill loads only when its description matches the task, and an agent adding a button label does not see that as a writing task. The rules fit in about fifteen lines.

*Alternative:* a repository skill `frontend/.claude/skills/fan-copy`, like `visual-baselines` and `e2e-auth`. Not now: it might not load at the moment copy changes. If the section later grows to include many before/after examples or a procedure, the examples move into such a skill, and `AGENTS.md` keeps the rules and a pointer.

### D2. The section's content

A new section, "Brand expression and copy voice", goes right after "Designing HTML and CSS: Material Design 3". It holds rules only, never token values, so it cannot drift from `tokens.css`.

- **Voice.** Guides, dialogs and snack bars use a short, playful friend voice (Discord-like), not explanatory or formal sentences. After a tap, a dialog does not ask again for the intent the tap already showed. It acknowledges the tap and names the one step left.
- **Where polite text stays.** Purchase, refusal, money and settings screens keep their polite text. A bulk rewrite into the friend voice was rejected on 2026-11-21; do not propose one again unless the owner raises it.
- **Labels in English.** The sign-up action is "Sign Up". Common English labels (Install, Follow, Hype) stay in English.
- **Reference strings.** Before writing a fan-facing string, compare it with `welcome.hero` and `timetable.celebration` in `src/locales/ja/translation.json`, and ask what the fan has already decided at that moment.
- **Look.**
  - One dark "stage-lit" theme. Adding light values is a change of its own.
  - Brand colours: magenta, electric blue and lime map to `primary`, `secondary` and `tertiary`. `--color-brand-primary` is used only where no text sits on it. Text on a magenta fill uses the darker `primary` role.
  - Glows are light in a brand colour, not elevation. Use one only where the surface's own spec describes it.
  - Display and headline styles use Righteous.
  - Surfaces with no M3 counterpart (artist bubbles, celebration, virtual ticket) and the FAB's equalizer glyph are the brand. Their own specs decide how they look; M3 does not.
  - The navigation bar's notch around the FAB is a departure from M3 that the `bottom-nav-bar` spec requires (fixed tab positions, and the sunk action menu resting in its socket), not a brand element. The section names it with that reason, the same reason as the CSS comment (D3).
- **Organizer console.** It keeps its own rule: magenta only for the page's primary action, the focus ring and the logo (organizer `design-tokens` spec). The section points to that rule instead of repeating it.

### D3. Where each M3 departure's reason goes

- **Notch:** a comment above the `.nav-bar[data-notch="true"]` rule in `bottom-nav-bar.css`. AGENTS.md asks for "a comment next to the rule". The comment says that M3's navigation bar has no FAB and that the bottom app bar, which once docked one, is deprecated. It gives the reason from the `bottom-nav-bar` spec's "Centre slot and notch around the action menu": the centre slot keeps the four tabs at fixed positions, and the notch makes the sunk action menu read as resting in its socket. It may add that `align-fan-web-with-m3` (`navigation-bar#n6`) kept the bar at 64 px because of the notch, and must not cite that change as calling the notch a brand shape.
- **`@material/web`:** one bullet in the M3 section of `AGENTS.md`. No single CSS rule is the right place for it. The bullet says the components are shadow-root and do not fit the oklch tokens or the CUBE `@layer` chain, citing `adopt-m3-cube-ui-foundation`. It adds that the library has been in maintenance mode since June 2024 with no further work planned (material-web discussion #5642). So M3 values come from the guideline and the `m3-design` skill, built in this app's own CSS.

### D4. "Link Target" waits for the overlay's own transitions

Before the final check, the story waits for every transition the overlay is running to finish: `Promise.all(overlay.getAnimations().map((a) => a.finished))`. Then it asserts `overlayIsGone` once. This is the structural fix the triage named. It also matches how `.storybook/motion.ts` already treats finite animations, as things a story can wait on. The wait ends when the fade ends, however slow the runner is.

*Alternatives:* a longer `waitFor` timeout, or `retry`. The triage rejected both because they hide a real failure.

### D5. "Scrolling Up From Restored Date" restores nearer the top

The story restores to an earlier date group than 30, so the number of scroll-and-settle steps drops roughly in proportion. Each step stays exactly the same: 240 px, `settled()`, drift under 2 px. The scenario it annotates ("Scrolling up from a restored date reaches earlier dates without a jump") is checked as before. The implementer picks the nearest start for which `grew` is still true at least twice, the assertion that earlier dates were added more than once on the way up. The restore must also still begin outside the first window the list builds. The story must keep failing if the list stops growing upwards, so try a start that is too near, see the assertion fail, and then choose the start.

*Alternatives:*
- A larger step. Rejected: drift is measured per step, and a step close to the viewport height can scroll the reference group out of view.
- A longer test timeout. Rejected for the reason in D4.

## Risks / Trade-offs

- [`AGENTS.md` is already 300 lines and every frontend session loads it] → Keep the section to about fifteen lines of rules. D1 says when the examples move out to a skill.
- [A transition can be missing when the story reads `getAnimations()`, for example if the fade has not started yet] → Read the animations after `hidden` is set. In "Link Target" the click's handler sets it. An empty list resolves at once, and `overlayIsGone` then checks the computed `display` itself, so a missing transition cannot pass the check by accident.
- [A nearer restore could make the timetable story too weak to catch a list that does not grow upwards] → D5's rule: confirm that a too-near start fails the `grew` assertion before choosing the start.
- [A green nightly after the fix may be luck] → The fix's own evidence is the story durations in the PR's Storybook job, compared with the 34 s and 18 s of the failing run (see Implementation record). Whether a scheduled `main` run stays green is watched on #1166, which is closed there, not by this change.

## Migration Plan

Documentation, comments and tests only. One frontend PR, merged when CI passes. Nothing is deployed and nothing needs rolling back.

## Implementation record

- **Restored start (D5).** Local runs of "Scrolling Up From Restored Date" in the `storybook` project, by the index into `DEAL_GROUPS` the list restores to:
  - 6: fails, `expected 1 to be greater than 1` (the `grew` assertion).
  - 12: fails, same assertion.
  - 14: fails, same assertion.
  - 15: passes (chosen: the nearest start that adds earlier dates twice).
  - 16, 18, 24: pass.
  - 30 (before): passes locally in about 12 s of test time; 15 takes about 3.3 s.
- **Link Target (D4).** With the overlay's exit transition lengthened to 3 s (a temporary local edit of `coach-mark.css`, reverted), the story passes in both `storybook` and `storybook-ja`. The old wait used `waitFor`'s default of about 1 s, so the new wait follows the transition, not a clock.
- **CI evidence (PR liverty-music/frontend#1169, run 46457578889).** "Link Target" passed in 835 ms in both Storybook projects. "Scrolling Up From Restored Date" passed in 9.3 s and 10.2 s, against 34 s in the failing run of #1166 (restore at index 30). The 18 s of its neighbour in that run was the slow-runner baseline.
