## Context

See proposal.md for the motivation. What shapes the approach:

- The shared type styles (`shared/styles/m3-sys.css`) point display and headline at `--md-ref-typeface-brand`. The fan app sets it to `"Righteous", var(--md-ref-typeface-plain)` (`src/styles/tokens.css`), the organizer console to the plain typeface. So 24 px decides the typeface today, and an event title and 「サインアウトしますか？」 cannot differ.
- About 35 declarations in the fan app read `--md-ref-typeface-brand` directly: ticket print, the handoff pass, the swap glyph, the quest stub and the Timetable card's artist name. They want Righteous.
- 851マカポップ is not on Google Fonts. Its maker's terms (https://pm85122.onamae.jp/851mkpop.html, read on 2027-01-01) allow modification, redistribution and commercial use, and forbid claiming authorship and selling the font.
- Measured on the 4.4 MB original, version 1.01:
  - it draws all 6,355 kanji of JIS levels 1 and 2, kana, and Latin-1 and Latin Extended-A;
  - 5,888 characters it claims have an empty glyph, among them 「–」, 「—」 and Hangul. Served as it is, they would show as blanks;
  - it has one weight, proportional kana of its own and no `palt`.
- The service worker precaches every `assets/**/*.woff2` (`scripts/build.ts`).
- `fan-web` v1.221.0 (quest tickets) is held on the preview as of 2027-01-01.

## Goals / Non-Goals

**Goals:** one rule for which typeface a text takes; no wait and no blank for a name while the font loads; no font file fetched by a fan who never opens a screen with the brand typeface.

**Non-Goals:** changing the body typeface (the owner kept Noto Sans JP after comparing M PLUS 1, IBM Plex Sans JP and others); the shared images drawn on a canvas; the virtual ticket's designs; any typeface of the consoles.

## Decisions

### Type styles are plain, and the brand typeface is applied by role

Every shared type style uses `--md-ref-typeface-plain`. The fan app has two more tokens: `--md-ref-typeface-brand` (851マカポップ, then the plain stack) and `--typeface-logo` (Righteous, then the plain stack). Two utility classes, `.typeface-brand` and `.typeface-logo`, set one of them next to the element's type style; the stylesheets that read `--md-ref-typeface-brand` today read `--typeface-logo`. The organizer's own `--md-ref-typeface-brand` has no reader left and is removed.

Alternative: keep display and headline in the brand typeface and opt functional headings out. Rejected: about 25 functional headings would each carry an exception, a new heading would be wrong by default, and a 22 px artist name would still need an opt-in.

Where `.typeface-brand` goes:

| Surface | Element | Style |
|---|---|---|
| Welcome | `welcome-title`; `welcome-section-tagline`; `welcome-demo-lead` | unchanged |
| Concert sheet | `sheet-event-title` | unchanged |
| Concert sheet | `sheet-artist-name` | title-medium → title-large |
| Concert | `event-title`; `event-performer-name` | unchanged |
| Order | event title | unchanged |
| Tickets | `ticket-stage-artist` | unchanged |
| Celebration | `celebration-text` | unchanged |
| Prompt card | `prompt-card-title` | title-medium → title-large |

The quest ticket reads the token in its own stylesheet (its hook and `.message`), as its type is sized to the ticket. `welcome-opening-name`, the lane names and the Timetable card's `artist-name` take `--typeface-logo`.

### The quest ticket is included

The owner asked for the "side quest card" in 851マカポップ; that is the quest ticket, which replaced the Timetable's prompt card. Its hook lines are sized from a weight of 1 per full-width character (`hook-lines.ts`), which leaves 851マカポップ's narrower kana short of the ticket's edge. The weight becomes the line's width measured on a canvas in the typeface it is drawn in, once `questFonts` has settled, which the ticket already waits for. The hook is set without tracking and without the space `text-autospace` adds, which a canvas does not measure. A line then fills the ticket in 851マカポップ and still fits when the font cannot be had and Noto Sans JP, with its wider kana, draws it. Dela Gothic One is no longer loaded; Anton stays on the ticket's number and in its drawing.

Alternative: a table of the font's advances, generated with the font files. Rejected: it is right only for 851マカポップ, so a line would pass the ticket's edge in the fallback typeface.

In the small ticket the longest lines are about 16 to 18 px at a 112 px lane, thinner than in Dela Gothic One. The owner compared both on 2027-01-01 and chose 851マカポップ.

### Font files: generated once, kept in the repository

`scripts/generate-brand-typeface.py`, run with a pinned `fonttools`, reads the original font and writes WOFF2 files and a module with each file's URL and `unicode-range` into `src/styles/brand-typeface/`. They are committed: the font has not changed since 2022, and a build does not depend on the maker's site. A README there names the maker, the version, the terms and the command.

- **The file of fixed texts:** the characters of the app's fixed brand texts in Japanese and English (Welcome, prompt cards, celebration, quest tickets) and ASCII. About 200 characters, 23 KB, where Welcome's texts alone would take about 110 KB from the other files.
- **The other files:** the remaining characters with a drawn glyph, split by the unicode ranges Google Fonts uses for Noto Sans JP. 123 files, 2.5 MB in all; a name takes 3 to 6 of them, 30 to 60 KB.
- Characters with an empty glyph are left out of `unicode-range`, so the browser draws them in Noto Sans JP. So are all spaces but the ordinary and the full-width one: a file of nothing but spaces has no outline, and Chrome refuses to load it.
- A character added later to a fixed text comes from the other files until the script is run again, so nothing has to guard it.

Alternatives: one file (4.4 MB, far more than any name needs); only the 2,136 jōyō kanji (names use 髙, 﨑, 凛 and the like); splitting at build time (a Python step in every build for output that never changes).

### Loading

- `font-display: swap` on every face: the name is readable at once and changes when the font arrives. `optional` would leave the first visit in Noto Sans JP for good, and `block` would hide names.
- A script, imported after the first render, registers the faces as `FontFace` objects, so that no screen waits for them. A font file is then fetched when a text on the page needs it. It is not a stylesheet, because the build puts the CSS of every module into the one stylesheet the page waits for, and these would be 124 rules.
- Nothing is preloaded. Welcome begins with the opening, whose name is in Righteous, and the hero title is a screen below it. The title is laid out from the start, so the browser fetches its file while the opening film plays, which takes up to 4 seconds to complete the name. A visitor who scrolls sooner on a slow connection sees the title change once, like any name.
- The small quest ticket waits for its fonts as it does today (`questFonts`), now for this script and the brand typeface. An opened one does not wait, and measures its lines again once they are here.
- The files stay out of the precache through a `globIgnores` entry, which `verify-precache` checks: 2.5 MB at install is not worth a name's look offline.

### Preview

**Yes.** The change touches the look of most main screens, and whether the names read well on a phone cannot be checked by CI. The owner approves it on `https://preview.liverty-music.app` on an Android phone.

### Approval before archive

Needed, since the UI changes; the approval on the preview is that approval, and no second one is asked.

## Risks / Trade-offs

- [A title wraps differently when the font arrives, since 851マカポップ is narrower than Noto Sans JP] → Accepted for names, which are data, and for Welcome's title, which is normally loaded before the visitor reaches it.
- [The prompt card's title takes two lines on a 360 px screen, and the card grows from about 124 px to 160 px] → Accepted and written in the `prompt-card` spec. It is on My Artists only.
- [A name mixes typefaces when it has a character 851マカポップ does not draw, such as Hangul] → The name stays complete and readable.
- [Coarse outlines at large sizes, which the maker warns about] → The largest use is 45 px (`ticket-stage-artist`); checked on the preview.
- [The rule drifts as screens are added] → `AGENTS.md` states it, and Storybook checks the computed typeface of one functional heading and one name.

## Migration Plan

1. Merge to `frontend` `main` at any time. Do not cut a release while v1.221.0 is held on the preview.
2. Publish a pre-release, get the owner's approval on the preview, promote.
3. Rollback: release the previous version. Nothing is stored.
