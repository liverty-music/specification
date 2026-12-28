# Tasks

Every task is in the frontend repository.

## 1. frontend: the artist colours (design-tokens "Artist colours", "Artist fills have a limited chroma"; design.md decisions 1 and 2)

- [ ] 1.1 Add a unit test to `artist-colors.spec.ts` that the card fill, the lit card fill, the accent and the `bubble-*` uses have a chroma of 0.26 or less (scenario "Every fill is within the limit"). Run it against today's table and quote the failure, then set the values of design.md decision 1, regenerate `artist-palette.css` with `bun scripts/generate-artist-palette.ts`, and quote the pass. Replace the pinned values in "returns the values the old formulas gave…" with the new ones. The halo tests (scenario "Readable on every hue") pass unchanged.
- [ ] 1.2 In `month-jump.stories.ts`, read the card's fill from its `--artist-*` property instead of repeating its value. Verify that the capsule's icon still measures at least 3:1 on every sampled hue (route/timetable "Over a lit card").
- [ ] 1.3 Verify in the app on a local server, at 412 × 915, that the Tier view shows the new colours, and attach a screenshot to the PR beside today's (scenario "One artist, one set of colours"). Render the tier list image and the live lineup images, open them, and check that every name is legible (scenario "Images use the same colours"). Update the visual baseline of My Artists with the `visual-baselines` skill.

## 2. frontend: the Timetable's cards (timetable-grid)

- [ ] 2.1 Verify that a matched card keeps its light: `concert-card-spotlight.css` and the `lit-*`, `beam-*` uses other than `lit-fill-*` are unchanged in the diff, and the `Matched` story passes with no edit to what it asserts about the border, glow and beam (scenarios "Matched card is lit like a stage", "Matched card has a light beam from above"). The axe check of `ArtistNameIsReadableOnEveryHue` passes on the new fills (scenario "Artist name is readable on every hue").
- [ ] 2.2 Attach screenshots of the Timetable and the Welcome demo at 412 px and at 1280 px to the PR, and verify in them that the stage header and the dates look as they do today.

## 3. frontend: Discovery's bubbles and water (route/discovery, route/settings; design.md decisions 5 to 8)

- [ ] 3.1 Add the `bubble-film-*` uses and paint the body and the ghost from them, without the rim (scenarios "An artist's bubble", "A ghost placeholder bubble"). Test the painted body: at most 25% opaque at the centre, most opaque between 85% and 100% of the radius, transparent from 110%, and the same at a given distance in every direction. Quote the failure on today's body and the pass.
- [ ] 3.2 Add the drift and the stretch of decision 6 as pure functions with their own unit tests (at most 6 px on each axis, at most 2%, both zero with Animation off), and use the drawn position for the renderer, the hit test, the keyboard selection, the events and the tap's effects. Tests: scenarios "The fan only watches", "Animation off" and "Tap on a drifting bubble", the last one failing while the hit test still uses the physics body. The test of "Bubbles at rest stay where they are" keeps passing on the physics bodies.
- [ ] 3.3 Replace `discovery-starfield` with `discovery-water` and remove the `starfield-twinkle` keyframes. Move `e2e/functional/discovery-background.spec.ts` to the new component, keeping its check that every row is painted above it, and cover "The bubble field is shown", "Water with Animation off" and "Search and the Concerts view". Update `reduced-motion.spec.ts`. No mention of a starfield is left in the repository.
- [ ] 3.4 Add Discovery to the description of the Animation switch in both languages, and extend the tests of "Turned off", "Device asks to reduce motion" and "Chosen over the device setting" to the bubbles and the water.
- [ ] 3.5 Verify in the app on a local server, not in Storybook, at 412 × 915 and at 1280 × 900: Discovery draws its bubbles from the Worker with no console error, the bubbles drift, the water moves, and a performance trace of 5 s without touching shows no paint caused by `discovery-water`. Attach screenshots and a short screen recording to the PR.
- [ ] 3.6 Owner: connect the Android phone by USB with remote debugging on. Then, on the frame reference setup, measure "Idle field of 50 bubbles" and "Tap on a bubble in a field of 50" for production, for the new build with the water hidden and for the new build, and record the three results with the device, Android and Chrome versions in design.md decision 8. If a bound does not hold, reduce the water as decision 8 says and measure again.

## 4. frontend: release through the preview (design.md decision 3)

- [ ] 4.1 Retake the install screenshots with `bun run screenshots:install`. Open both files and check that they show the new colours. They date from 2026-12-08, before the bubbles' last colour change.
- [ ] 4.2 After every PR of groups 1 to 4 has merged and its push-path image is built, publish a `fan-web` pre-release to `https://preview.liverty-music.app` (cloud-provisioning `docs/runbooks/prod-image-tag-pinning.md`, "Preview and promotion"). Verify that the preview serves the new version.
- [ ] 4.3 Owner: on an Android phone, on the preview, look at Discovery, the Timetable, the Tier view and both share images. Check that the colours are calm enough to answer the feedback, that matched cards still stand out from unmatched ones, and that the bubbles' drift and the water are pleasant and restrained. Approve the promotion in the frontend session, or name the values to change.
- [ ] 4.4 Promote the approved release to production. Verify with a read-only check that production serves the promoted version and that `/discovery` draws its bubbles with no console error.
