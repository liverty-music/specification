## Why

Every word of Japanese in the fan app is drawn in Noto Sans JP, so the names and invitations that should carry the excitement of a show look like any other app's settings screen. The owner compared dozens of free Japanese typefaces on real screens and chose 851マカポップ, a hand-drawn marker face, for the words that should leave an impression, and Noto Sans JP for everything a fan reads or operates.

## What Changes

- Names and invitations are drawn in 851マカポップ, Japanese and Latin alike: event titles and artist names set at 22 px or larger, the hero title and section lines of Welcome, the celebration message, the prompt card's title, and the hook and completion message of the quest ticket (now Dela Gothic One).
- Every other display and headline text is drawn in Noto Sans JP, its Latin letters and digits included (now Righteous): screen titles, confirm dialogs, help, legal pages, results.
- The typeface follows what a text is, no longer its size.
- The prompt card's title and the artist name on the concert sheet grow from 16 px to 22 px, because 851マカポップ is hard to read at 16 px.
- Righteous stays on the Liverty Music logo, the lane names HOME, NEAR and AWAY, the Latin letters of artist names on Timetable cards, and the print on tickets.
- Unchanged: body text, buttons and labels; the Timetable's and the tier list's cards; the shared poster and lineup images; the virtual ticket; the organizer, admin and reception consoles.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `components/infrastructure/fan/web/global/design-tokens`: which text uses the brand typeface, the logo typeface and Noto Sans JP, and what shows while the brand typeface loads
- `components/infrastructure/fan/web/global/prompt-card`: the title's style and the card's height
- `components/infrastructure/fan/web/global/page-help`: section titles are in Noto Sans JP
- `components/infrastructure/fan/web/global/timetable-grid`: the lane names are in the logo typeface; the artist name's size range is corrected to the one in use

`quest-ticket` is not in the main specs yet (`offer-quests-on-the-timetable` adds it) and names no typeface, so its typeface is stated in `design-tokens`. The organizer `design-tokens` already requires Noto Sans JP for every style and does not change.

## Impact

- `frontend`: shared type styles, fan tokens, self-hosted font files, the templates of the surfaces above, the quest ticket's line sizing, the service worker's precache list, Storybook fonts, `AGENTS.md` "Brand expression and copy voice".
- No change to proto, `backend` or `cloud-provisioning`. The font files come from the app's own origin, which the Content-Security-Policy already allows.
- No analytics event: no screen or fan action is added, and the existing events of the prompt card, the quest ticket and Welcome keep measuring their use.
- Ships after `offer-quests-on-the-timetable` reaches production, since `fan-web` v1.221.0 is held on the preview.
