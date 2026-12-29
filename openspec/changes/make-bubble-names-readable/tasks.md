# Tasks

## 1. frontend: the names (route/discovery "A bubble shows the whole artist name"; design.md decision 1)

- [ ] 1.1 Replace the layout in `sprite-paint.ts` as decision 1 says, and remove `wrapText`'s rectangle, its anti-orphan rule and the parity test against the old per-frame code. Test all six scenarios of the requirement in a real browser canvas (`sprite-paint.browser.spec.ts`), with the whole name compared to the drawn lines, and quote in the PR that "A long name on the smallest bubble" and "A name that cannot fit" fail on today's code and pass on the new one.
- [ ] 1.2 Count the cut names of the 6,012 again with the shipped code, as design.md "Context" describes, and record the result there. At a radius of 30 px at most 7 are shortened with Roboto and Noto Sans JP, and every shortened one ends in "…".
- [ ] 1.3 Run `scripts/measure-discovery-frames.ts` on `main` and on the new build. "Fifty artists arrive at once" and "Frame budget holds" stay within their bounds. Record the medians in design.md.

## 2. frontend: the buttons (route/discovery "Artist bubbles are buttons for assistive technology"; design.md decision 2)

- [ ] 2.1 Render one button per shown artist bubble in the canvas and replace `focusedBubbleIndex` and the key handling of Enter and Space as decision 2 says. Test every scenario of the requirement; quote in the PR that "Moving through the bubbles" fails on today's code and passes on the new one.
- [ ] 2.2 Verify on a local server, at 412 × 915, with Chrome's accessibility tree: the field lists one button per shown artist bubble and none for a ghost or a waiting member of the field, Tab enters and leaves the field in one step each, 10 follows with Enter keep the focus inside the field, and a touch on a bubble still follows exactly once. Check in PostHog's autocapture settings and `session-recording.ts` that the new buttons send no additional event.
- [ ] 2.3 Search the fan app, the organizer console and the admin console for other canvases that take input without a named element for each target (the class of this bug), and fix or report each in the PR.

## 3. frontend: release

- [ ] 3.1 After the PRs have merged and the push-path image of the last one is built, publish the release. Verify with a read-only check of production at 412 × 915 that `/discovery` shows ASIAN KUNG-FU GENERATION whole, that the accessibility tree lists the artists' buttons, and that the console has no error. Keep screenshots before and after for the closing page.
