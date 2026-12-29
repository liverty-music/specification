## Context

A bubble's radius is a random value from 30 to 45 px, chosen without regard to the name. `computeLabelLayout` in the frontend's `sprite-paint.ts` wraps the name into a rectangle 1.6 radii wide with at most 3 lines, starting at a font size of 38% of the radius and going down to 10 px (on bubbles where the 0.5 px steps miss 10 px, to as little as 9.5 px). When the name does not fit even then, `all.slice(0, maxLines)` drops the remaining lines. A word wider than the rectangle is split between two characters at any size, because the layout counts a split word as fitting: BIGMAMA becomes "BIGM / AMA" on a bubble of 45 px, where it would fit whole in a slightly smaller size. The rule that avoids a last line of one or two characters also drops the space it moves letters across: PEOPLE 1 becomes "PEOP / LE1".

The bubble field is a `<canvas role="application" tabindex="0">` with a translated `aria-label` and no content. The arrow keys move `focusedBubbleIndex`, which only draws a ring on the canvas.

**Measured on 2026-12-29** with the real layout code in Chromium, fonts Roboto Bold and Noto Sans JP Bold (what Android uses). The names are the 6,012 artists in production that are verified and active, the ones Discovery may offer (1,194 with Japanese characters, 4,818 without), each at radii of 30, 33, 36, 39, 42 and 45 px.

| | Names cut at 30 px | 36 px | 45 px | Pairs of name and radius with a word split | Mean font size |
|---|---|---|---|---|---|
| Today | 45 (8 Japanese, 37 other) | 12 | 2 | 13.0% | 14.21 px |
| Decision 1 | 7 (1 Japanese, 6 other) | 1 | 0 | 1.6% | 14.08 px |

The row "Decision 1" was counted with the code of the change (`label-layout.ts`) on the same names, fonts and radii. At 33 px 2 names are cut, every shortened name ends in "…", no line is wider than 1.7 radii, and no name takes more than 5 lines.

- A guest in Japan sees the 100 top artists. Today one of them is cut, ASIAN KUNG-FU GENERATION, at radii up to 36.8 px, which is 45% of its bubbles. With decision 1 none is cut.
- The 7 names left at 30 px: Morgan Adams Quartet Plus Two, Aperture Science Psychoacoustics Laboratory, The Jon Spencer Blues Explosion, The Temperance Movement, ビクター・ファンタスティック・オーケストラ, MASS OF THE FERMENTING DREGS, Original StarKid Cast of Cinderella's Castle.
- With Segoe UI Bold (Windows) the counts at 30 px are 68 today and 9 with decision 1. San Francisco (iPhone) was not measured, because the font is not available here.

**What the guidelines say** (read on 2026-12-29):

- [Primer, Truncation](https://primer.style/accessibility/patterns/truncation): "The most accessible static element is one that is not truncated", and "If you must truncate, consider wrapping the text".
- [Material 3, Writing and text](https://m3.material.io/foundations/writing): "Don't truncate content without providing users another way to see it". Its smallest type style, label small, is 11 px.
- [Carbon, Overflow content](https://carbondesignsystem.com/patterns/overflow-content): truncated items "are represented by an ellipsis".
- [HTML Standard, the canvas element](https://html.spec.whatwg.org/multipage/canvas.html): "authors should have a one-to-one mapping of interactive regions to focusable areas in the fallback content".

No source covers a label inside a small circle; decision 1 applies the rule "wrap instead of truncating" to this shape.

## Goals / Non-Goals

**Goals:**

- A fan reads the whole name on the bubble; in the rare case where it cannot fit, the fan sees that it is shortened.
- A fan with a screen reader hears each artist's whole name and can follow from the bubble field.

**Non-Goals:**

- The size of the bubbles, how many a field shows, and their look.
- Line breaks at Japanese word boundaries (see decision 1, rejected).

## Decisions

### 1. The lines follow the circle

A line's width is the chord of a circle of 97% of the radius, at the edge of the line's letters that is farther from the centre, and at most 1.7 radii (85% of the bubble's width). 97% is where the corners of today's text rectangle already lie. Without the limit of 1.7 radii, a name on one line, such as T.M.Revolution, would reach the bubble's faded edge. `paintLabel` also hands the canvas a maximum width of 1.6 radii, which squeezes the letters of a wider line; that limit goes, because the layout already keeps every line inside the circle. The line height is 1.15 times the font size (1.25 today). A name takes at most 5 lines.

One search finds the layout: for each font size from the largest to 10 px, and for 1 to 5 lines, fill the lines with whole words; the first that fits wins. When none does, the same search runs again and splits only the words that are too wide for any line at 10 px, and then once more with any word allowed to split: without the middle step, STEREO would be split because FOUNDATION has to be. A name that still does not fit is filled at 10 px, with its too-wide words split in the same way (any word, only when nothing would be left), and its last line ends in "…". Where that would leave a single letter of a split word before the "…", the name takes one line less.

The found layout is then narrowed evenly while it keeps its number of lines and its splits, so the lines come out balanced; this replaces the "anti-orphan" rule of `wrapText`, which splits words and loses the space in PEOPLE 1. Of the narrowed layouts, the narrowest that leaves no single character alone on a line wins: the rest of a split word keeps at least two letters, and a Japanese name takes the character before its last one to the last line.

The layout is in `label-layout.ts`, apart from the painting, and it measures each string once at one font size and scales the width. Chromium rounds the advance of each letter to whole pixels on some systems, so the canvas measures and draws with `textRendering = 'geometricPrecision'`, which keeps the width proportional to the font size. Without it, lines came out up to 5.5 px wider than the circle allows.

Latin text breaks at spaces, and only there unless a word has to be split. Japanese text breaks between characters, as is usual for Japanese, but closing punctuation, small kana and 「ー」 stay with the character before them.

The layout runs in the sprite worker as today. It measures less text than today (381 measurements instead of 476 for the 100 top artists) and takes about 2 ms for all 100 on a laptop, so the timing bounds of "Revealed bubble names fade in on real time" are not at risk.

The frames confirm it. `scripts/measure-discovery-frames.ts` ran on 2026-12-30 in Chrome on a Windows laptop (Intel GPU, mains power), alternating a build of `main` without the change (fdc9a131) and a build with it. Medians of 5 runs:

| | Bound | Without the change | With the change |
|---|---|---|---|
| Fifty artists: all names shown after | 600 ms | 420 ms | 455 ms |
| Fifty artists: entrance frame interval, p95 | 34 ms | 17.8 ms | 21.4 ms |
| Idle field: frame interval, median / p95 | 17 / 34 ms | 16.7 / 16.8 ms | 16.7 / 16.8 ms |
| After a tap: longest frame | 200 ms | 184 ms | 67 ms |
| After a tap: frames over 50 ms | 5 | 2 | 1 |

Every median is within its bound. Single runs vary widely (entrance p95 17 to 33 ms in both builds, longest frame after a tap up to 234 ms with the change), so the differences between the two builds are not evidence of a change in speed.

Rejected:

- **Only add "…" to today's layout.** 45 names stay cut although there is room in the bubble, and Material 3 asks for another way to see a truncated text, which a bubble does not offer: a tap follows at once.
- **A smaller font.** With decision 1, a floor of 9 px would leave 2 names cut instead of 7, and 8 px none. Material 3's smallest style is 11 px, and today's 10 px is already below it.
- **A floor of 11 px**, Material 3's smallest. 47 names would be cut at 30 px instead of 7. Kept at 10 px for that reason.
- **Larger bubbles for long names.** A ghost's size is chosen before its artist is known, so a bubble would have to grow and push its neighbours when the artist arrives, for 7 names in 6,012.
- **Breaking Japanese at word boundaries with `Intl.Segmenter`.** It improves some names (「交響楽団」 stays whole) and worsens others (「に。」 alone on a line), and its dictionary differs between browsers.

### 2. The canvas contains one button per artist bubble

The canvas gets the role `group`, keeps its label, and loses its `tabindex`. Inside it, the template renders one `<button>` for each artist bubble shown on the screen, with the artist's name as its text. A member of the field that waits behind the shown bubbles has no bubble, so it gets no button. Browsers do not draw this content, but expose it to assistive technology and let it take the focus. Checked in Chromium on 2026-12-29: the accessibility tree lists each button with its name, Tab reaches the first, and Enter and Space send a `click`.

One button at a time has `tabindex="0"`, the others `-1` (a roving tabindex), so the field stays one tab stop. The arrow keys move the real focus. `focusedBubbleIndex` goes away: the ring is drawn around the bubble whose button has the focus. A button's `click` calls the code a tap calls, at the place where its bubble is shown. Enter and Space need no code of their own any more.

The list of buttons changes when the shown bubbles change, never per frame. When the focused bubble is no longer shown, because its artist was followed or newer artists pushed it out of sight, the focus moves to the next button, or to the first when it was the last.

Rejected:

- **Announce the name in the page's status region when the arrow keys move.** It serves only fans with a keyboard. TalkBack and VoiceOver on phones move by swiping from element to element and would still find no bubble.
- **`aria-activedescendant` on the canvas.** It has the same gap on phones and keeps a second notion of focus next to the browser's.

### Analytics

No new event. The change adds no fan action: a follow from a bubble, by touch, key or screen reader, runs the code of a tap, so `artist.follow.guest` (emitted by the frontend, `source` = `discovery`) and `follow.created` (emitted by the backend) count it as today. `perf.discovery_reveal` keeps measuring when the names appear.

### Preview

No preview. The change is a bug fix with no new screen, and the owner approves its look from the pictures of the plan. It is released directly.

### Approval before archive

Needed, because the look of the names changes. The owner looks at Discovery in production. The closing page shows bubbles before and after. The owner may also try TalkBack on an Android phone: the accessibility tree is checked by tests, but no test runs a real screen reader.

## Risks / Trade-offs

- [In a name with 4 or 5 lines the text fills the bubble closely] → only names that would otherwise be cut or have a split word take that many lines at a small size; the pictures in the plan show the tightest cases.
- [A name of one long word, such as go!go!vanillas, is drawn smaller than today instead of being split] → its font size stays at 10 px or more, and over all names the mean size changes by 0.13 px.
- [Some names change their line breaks although they fit today] → intended: one rule for all names instead of a special case for long ones.
- [A long word such as GENERATION is still split on the smallest bubble] → every letter is shown; the alternative is a font below 10 px.
- [A screen reader's focus rectangle does not surround the bubble, because the buttons have no place on the page] → the ring on the canvas marks the bubble.
