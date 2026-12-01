## 1. frontend: the hero's address and connection (components/infrastructure/fan/web/global/concert-sheet)

- [x] 1.1 Add the pure function that turns an original fanart.tv background address into its preview copy, the path segment the size constant names (`/bigpreview/` as planned; design decision 1) to `src/entities/artist.ts`, use it in `eventBackgroundUrl`, and cover "Small copy requested" and "Other image host" with an `@spec`-annotated unit spec; verify the spec passes and that the sheet's hero `src` is the preview address
- [x] 1.2 Add `<link rel="preconnect" href="https://assets.fanart.tv">` to `index.html` (design decision 2); verify in the production check of 3.1 that the hero request reuses an open connection (no new TLS handshake in its timing)

## 2. frontend: the hero's states and its story (components/infrastructure/fan/web/global/concert-sheet)

- [x] 2.1 Rework `concert-sheet-hero` to the three states of design decision 4 (empty `src` is loading, `decode()` before loaded, `error` removes the hero and logs a warning), with the skeleton on `loading` and the reduced-motion presentation; verify with the stories of 2.2
- [x] 2.2 Add `concert-sheet-hero.stories.ts` with `Loading`, `Loaded`, `Failed`, the `reduced-motion`-tagged story and the `PreviewAndOriginal` story of design decision 5; the play functions carry `@spec` annotations for "Skeleton while the image loads", "Image fades in after decoding", "Image cannot be loaded" and "Reduced motion"; verify that `npm run test-storybook` passes the new stories in the four Storybook projects, and open `PreviewAndOriginal` in Storybook to judge the 400 px image by eye on a 390 px column
- [x] 2.3 Add the `PreviewAndOriginal` finding to the pull request description: a screenshot of the two images and the owner's verdict on the softness (accept; or switch the constant to the 200 px `/preview/` copy, which the requirement still allows; or open a new change that amends the requirement for a blur-up or the original)

## 3. Production check (after the frontend release is live)

- [x] 3.1 Run the read-only Playwright check of design decision 6 against the deployed app and record its numbers (request path, response size, connection reuse, sampled opacities) in the pull request; it must show the constant's preview segment (`/bigpreview/` as planned), under 30 KB, and an opacity sampled between 0.05 and 0.95
