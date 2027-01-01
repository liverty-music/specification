## 1. frontend: fonts and tokens

- [x] 1.1 Add `scripts/generate-brand-typeface.py` and commit its output in `src/styles/brand-typeface/` (the file of fixed texts, the other files, the module that lists them) with a README naming the maker, version 1.01, the terms and the command; verify that a second run gives the same files and that no generated file holds a character with an empty glyph
- [x] 1.2 Point every shared type style at the plain typeface; set `--md-ref-typeface-brand` to 851マカポップ and add `--typeface-logo` in the fan tokens; remove the organizer's `--md-ref-typeface-brand`; add the `.typeface-brand` utility; update `test/shared/m3-sys-tokens.spec.ts`; verify that the organizer's Storybook images do not change
- [x] 1.3 Move the ticket print, handoff pass, swap glyph, quest stub and seal, lane names, Welcome's opening name and the Timetable card's artist name to `--typeface-logo`; these have no Storybook image, so verify that their stylesheets differ only in the name of the token, which keeps its value
- [x] 1.4 Register the faces from a script imported after the first render and keep the font files out of the precache; `verify-precache` covers "Offline files"; verify on a build served with the production Content-Security-Policy that Welcome's first render does not wait for the script and that the file of fixed texts is fetched once, while the opening is on the screen
- [x] 1.5 Load 851マカポップ in `.storybook/fonts.ts`, so that stories are drawn in it

## 2. frontend: surfaces

- [x] 2.1 Apply `.typeface-brand` to the elements of the table in `design.md`, and set the concert sheet's artist name and the prompt card's title in title-large; stories check the computed typeface for "Texts in the brand typeface", "Smallest brand text on a screen", "Event title in small text" and "Confirm dialog and event title of the same size"
- [x] 2.2 Update the page header, page help and timetable grid stories to the new typefaces; stories cover "Card stays compact" at 412 px, "Title on two lines" at 360 px and "Card on a 320 px screen" in ja and en
- [x] 2.3 Set the quest ticket's hook and done message in 851マカポップ, size each line from its width measured in the typeface it is drawn in, and stop loading Dela Gothic One; stories cover "Quest ticket without the brand typeface" and show all eight tickets at 320 px and 412 px in ja and en with no line past the ticket's edge
- [x] 2.4 Rewrite `e2e/functional/typefaces.spec.ts` for the scenarios of `design-tokens`: "Japanese in a headline", "Event title and artist on the concert sheet", "Latin artist name", "Quest ticket", "Artist names on Timetable cards", "Lane names", "Slow connection", "First visit to Welcome", "A character the typeface does not draw" and "Offline"; verify it passes on both device profiles
- [x] 2.5 State the rule in `AGENTS.md` ("Look" in "Brand expression and copy voice") and in the comments of `index.html` and the tokens; verify `git grep` finds no text saying that display or headline styles use Righteous
- [x] 2.6 Regenerate the Storybook visual baselines in the pinned container and review each changed image against the table in `design.md`; verify that no image outside it changes, other than headings whose Latin letters leave Righteous

## 3. frontend: release

- [x] 3.1 After `fan-web` v1.221.0 is promoted or withdrawn and no other pre-release is held, publish a pre-release and check on `https://preview.liverty-music.app` that names and invitations are in 851マカポップ, screen titles in Noto Sans JP, and the font files answer 200 with an immutable cache header
- [x] 3.2 Owner: check Welcome, the concert sheet, the quest tickets, My Artists and Tickets on the Android phone, and approve
- [x] 3.3 Promote to production and verify on `https://liverty-music.app`, read-only, the same points as 3.1

## 4. frontend (after verification)

- [x] 4.1 Tighten the tests the verification found weak: the lower limit of a Timetable card's artist name, the event title on the concert page, the order and the checkout, the confirm dialog's heading, the offline test, and the hook's missing space between scripts; each new assertion fails without the behavior it checks
