# Tasks

Every task is in the frontend repository.

## 1. frontend: the artist colours (design-tokens "Artist colours", "Artist colours have a limited chroma"; design.md decisions 1, 2 and 5)

- [ ] 1.1 Add a unit test to `artist-colors.spec.ts` that every use in the table has a chroma of 0.26 or less (scenario "Every artist colour is within the limit"). Run it against today's table and quote the failure, then set the values of design.md decision 1, regenerate `artist-palette.css` with `bun scripts/generate-artist-palette.ts`, and quote the pass. Replace the pinned values in "returns the values the old formulas gave…" with the new ones. The halo tests (scenario "Readable on every hue") pass unchanged.
- [ ] 1.2 Move the laser beam's colours into the table as `laser-*` uses, set `--artist-hue` in `beam-vars` instead of `--beam-hue`, and read the generated properties in `laser-beams.css`. Verify in the beam's story that the drawn colours equal `artistColor()` for the beam's hue (scenario "The laser beam is within the limit"), and that `grep -rnE "oklch\(.*--(_hue|beam-hue|artist-hue)" src --include='*.css'` finds matches only in `artist-palette.css`.
- [ ] 1.3 In `month-jump.stories.ts`, read the card's fill and beam from its `--artist-*` properties instead of repeating their values. Verify that the capsule's icon still measures at least 3:1 on every sampled hue (route/timetable "Over a lit card").
- [ ] 1.4 Verify in the app on a local server, at 412 × 915, not in Storybook, that Discovery draws its bubbles from the Worker with no console error. Attach screenshots of Discovery and of the Tier view to the PR, beside today's (scenarios "Discovery's bubbles", "One artist, one set of colours"). Render the tier list image and the live lineup images, open them, and check that every name is legible (scenario "Images use the same colours"). Update the visual baseline of My Artists with the `visual-baselines` skill.

## 2. frontend: the Timetable's light and stage header (timetable-grid; design.md decisions 3 and 4)

- [ ] 2.1 Reduce the matched card's shadows as design.md decision 3 says, and extend the `Matched` story to check that every shadow outside the card has an alpha of 40% or less (scenario "Matched card glow is visually subdued"). Verify that the story fails with today's shadows and passes with the new ones, and that the axe check of `ArtistNameIsReadableOnEveryHue` passes (scenario "Artist name is readable on every hue").
- [ ] 2.2 Restyle the stage header as design.md decision 4 says, and update its block in `timetable-grid.stories.ts`: the background, the letters, the 2 px line, and at least 4.5:1 between letters and background (scenario "Festival-style color-coded STAGE headers"). Verify with screenshots of the Timetable, Discovery's Concerts view and the Welcome demo at 412 px and at 1280 px, attached to the PR.

## 3. frontend: release through the preview (design.md decision 6)

- [ ] 3.1 Retake the install screenshots with `bun run screenshots:install`. Open both files and check that they show the new colours. They date from 2026-12-08, before the bubbles' last colour change.
- [ ] 3.2 After every PR of groups 1 to 3 has merged and its push-path image is built, publish a `fan-web` pre-release to `https://preview.liverty-music.app` (cloud-provisioning `docs/runbooks/prod-image-tag-pinning.md`, "Preview and promotion"). Verify that the preview serves the new version.
- [ ] 3.3 Owner: on an Android phone, on the preview, look at Discovery, the Timetable, the Tier view and both share images. Check that the colours are calm enough to answer the feedback, and that matched cards still stand out from unmatched ones. Approve the promotion in the frontend session, or name the values to change.
- [ ] 3.4 Promote the approved release to production. Verify with a read-only check that production serves the promoted version and that `/discovery` draws its bubbles with no console error.
