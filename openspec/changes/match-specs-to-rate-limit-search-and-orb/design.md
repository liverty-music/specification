## Context

See proposal.md for the motivation. The fixes themselves ship as bug fixes in the code repositories, because the specs already ask for the fixed behavior. This change corrects the texts.

## Goals / Non-Goals

**Goals:**

- Every requirement next to the four fixes says what the code does, with a test for each scenario.

**Non-Goals:**

- The check at the start of an attempt when it keeps failing with Unavailable or DeadlineExceeded. The run then ends at its timeout of 24 hours and the ConcertSearch stays pending, as "A failed check read is tried again or fails the background search" accepts ("leaving the ConcertSearch unchanged"). The Artist is still searched again: a pending search that started 20 hours ago or earlier no longer blocks a new one.

## Decisions

### D1. The rate limiting requirement states the result, not the order

An order of interceptors is implementation design, and a reader took "before the access log" for the order in the code. "Leaves an access log entry" can be tested and cannot be misread. The order itself is explained in a comment in `internal/infrastructure/server/connect.go`.

### D2. The orb's speed follows the code, not the old scenario

"Effective swirl combines base and transient" gives the formula `1 + (baseIntensity + swirlIntensity) * 2`, the code follows it, and a test covers it. The follow count is raised before the color goes in, so the speed rests higher after every follow: 1x before the first, then 1.67x, 2x and 2.2x. Each follow adds 2x to it for about a second. The scenario "3x and back to 1x" leaves `baseIntensity` out. Changing the code instead would remove the effect that the orb turns faster with each follow.

### D3. With reduced motion the pulse brightens the orb and moves nothing

A follow pulses the orb for 300 ms, and the pulse grew the glow and the particles as the swirl did. Every other effect of a follow that moves (shockwave, strobe, light rays, trails) is already off with reduced motion. Dropping the pulse too would leave the fan without the sign that the follow was registered, so it keeps its change of brightness and color, and the sizes stay.

## Risks / Trade-offs

- [A renamed requirement breaks a reference to its old name] → `@spec` annotations cite a spec and a scenario, and no scenario is renamed. A search of the specs and the code repositories for both old names finds no other reference (task 1.1).

## Preview and approval

- **Preview:** none. Nothing changes for a fan.
- **Approval before archive:** not needed. The change is text and tests.
