## Context

See proposal.md for the motivation. What the approach builds on (frontend `origin/main` at 3342b621, read on 2026-12-11):

- Timetable's share action draws a list of at most 6 concerts with Canvas 2D (`src/routes/timetable/share/timetable-image.ts`) after the tap, then calls `shareFile` (`src/lib/share/share-file.ts`), which accepts one file and downloads only the first.
- My Artists has no header control. Discovery puts its onboarding progress into the shell's page header through `IPageHeaderSlot` (`portal="target.bind: headerSlot.element"`).
- Guide moments are requested by a screen and shown by `GuideService`, which holds a moment back while a sheet, a dialog or the celebration after sign-up is open, and shows each one once per device. It does not hold one back during a guest's celebration, although global/guide-moment requires it: that celebration is an `<output>` and sets no flag (`guide-service.ts` `isBlocked`, `timetable-route.ts` `maybeCelebrate`).
- A guest's hype levels are kept on the device; a guest has no Ticket Journey. Pressing 「🔔 チケット販売の通知を受け取る」 in the concert sheet leads a guest to sign-up, and then marks the concert as Tracking (route/timetable "Concert sheet").

## Goals / Non-Goals

**Goals:**
- A guest can post a tier list within the first visit, and a fan can post their year from Timetable.
- The tap on the share button reaches the device's share sheet without waiting for drawing.

**Non-Goals:**
- Storing an image, or anything about a share, on a server.
- Drawing with HTML-in-Canvas (decision 3).

## Decisions

### 1. The tier list shows the hype levels, and the dots stay the control

The tier list is another view of the hype levels the fan already sets on My Artists, so it needs no data and no editor of its own. Dragging artists between rows was considered instead of the dots. It takes more movement than one tap per level, and WCAG 2.5.7 (Dragging Movements, Level AA) would require a non-dragging alternative beside it, which is what the dots are.

Watch is left out because posting "I would not go" about an artist is awkward for a fan. Artists are drawn as names in their own colours (`artistHue`): the right to redistribute the photographs from fanart.tv has not been verified.

### 2. The live lineup replaces the list of 6 concerts

Timetable keeps one share action with one meaning: the concerts the fan plans to attend. Two sets of images behind one action (the list for guests, the lineup for signed-in fans) would need a rule for which one appears. The consequence is that **a guest no longer shares concerts from Timetable**; they share the tier list. A guest who opens the share action learns that getting a concert's ticket alerts puts it into the images, and that action leads to sign-up, so the images become a reason to sign up.

The festival timetable's columns follow hype, not distance. A column per distance would show which region the fan lives in.

The year changes to the next one in December, because that is when people post plans for the new year.

### 3. Images are drawn with Canvas 2D, before the tap

Each image is 1080 × 1350 px (4:5). The preview draws every image when it opens, shows the resulting PNG itself, and hands over the same `File` on the tap. Drawing after the tap, as today, risks losing the transient user activation that `navigator.share()` requires, and the fan would see something other than what is posted. Each drawing waits for its fonts (`document.fonts.load`): Anton, which the virtual ticket already bundles, and Noto Sans JP.

The samples hold 8 artists and 9 concerts. For any other amount the lineup images follow one rule: **lay the content out at the sample's sizes, and when it is taller than its area, scale every height and font in the area by the same factor until it fits.** The factor is 1 for the samples' own data, so they come out unchanged. The floor is 24 px for an artist's name (the sample's `fit` stops at 18) and 18 px for a caption; a name still too wide is cut with 「…」, and a caption that would fall below the floor is left out, except a concert's date and venue, for which the 12-concert limit leaves room.

| Image | Area | Content that is laid out |
|---|---|---|
| Festival timetable | y 446 to 1250 | One line per concert: a month takes as many lines as its fullest column. All 12 months are named (the sample names 8). |
| Festival poster | y 372 to 1188 | From the bottom up: the 「チケット狙い中」 band, 3 concerts a line, then the Paid artists, with one size for each of AWAY, NEARBY and HOME (the sample draws the last two alike). Because the whole stack is scaled together, the band never meets the names. An artist with several concerts has the name once and one line of date and venue for each. |

Porting showed two places where the rules above and the sample's own data disagree (compared pixel by pixel on 2026-12-11; both images match the sample exactly but for the first):

- On the poster a HOME name is 58 px, smaller than a NEARBY one (70 px), because the spec draws a name larger the higher the hype level. In the sample this changes 「sumika」 alone.
- In the lineup images a name too wide for its place shrinks to 18 px, not 24 px, before it is cut, and a date line to 16 px: at 24 px the sample's 「ずっと真夜中でいいのに。」 would be cut, and its longest date line needs 16 px.

In the tier list the three rows are equal, as in the sample, until the tiles of one row would be too low for a 24 px name; that row then takes height from the others, and its neighbours' level names scale with their height. Sizes are settled while porting (task 3.1), where each case is drawn and looked at; the requirement to meet is that no text overlaps and the sample's own data comes out unchanged.

HTML-in-Canvas would let the images reuse the app's CSS, as the virtual ticket already does where it is available. [Chrome ships it from 157](https://developer.chrome.com/blog/html-in-canvas). [WebKit](https://github.com/WebKit/standards-positions/issues/630) and [Mozilla](https://github.com/mozilla/standards-positions/issues/1076) are still discussing it (both read on 2026-12-11), and the fan app supports the latest Safari and Firefox, so the images would need the Canvas 2D drawing as well. Each drawing is one function from plain values to a canvas, so it can be replaced later.

**The images look exactly like the samples in [`references/samples.html`](references/samples.html)**, which the owner asked for on 2026-12-11. Its `poster`, `grid` and `tier` functions draw them on the same 1080 × 1350 px canvas; the implementation ports those functions, keeping the layout, colours, fonts, background, crowd and wording, and replaces only the sample artists and concerts with the fan's own. A difference is allowed only for what the samples do not show: the count of what was left out, English text, other years, and the amounts below. The preview sheet and the header control follow the mock-ups in the same file for content and arrangement, and Material 3 and the app's tokens for measures. The artists' dates and venues in the file are invented.

### 4. Where each value comes from

| Shown | Read from |
|---|---|
| Artist name, hype level | signed-in: `FollowService.List`; guest: the follows kept on the device |
| Concert date, artist, venue | `ConcertService.ListFollowed` |
| Paid, Tracking, Applied, Unpaid | `TicketJourneyService.List` |

Timetable's route holds these already, but its filtered list is what the screen shows; the images read the unfiltered date groups.

### 5. One preview component, opened with a list of images

`share-preview` is a component on `bottom-sheet`. Its caller passes the images (a name, a text alternative and a draw function each), the hashtag text, the address, and the kind for analytics. It knows nothing about tiers or concerts. `shareFile` changes to accept one or more files and to download all of them when the browser cannot share files.

### 6. Guidance reuses guide moments and adds one

The new moment `timetable.myArtists` has its target in the bottom navigation bar, which sits outside the route; Timetable requests it and withdraws it on leaving, as other screens do. Today it would appear under a guest's celebration, and the tap that dismisses the celebration would end it. So the celebration overlay itself tells `PromptCoordinator` that it is open, from opening until its exit has finished, whichever celebration it shows; the Timetable route no longer does this for the one after sign-up alone. The overlay also stops closing on `pointerdown` and closes on `click` alone: today its fade can end while the finger is still down, and the `click` that follows counts as a tap outside the moment's target. The moment's condition (follows, and no hype level off the default) is the same as that of `myArtists.hype`, so a fan who has started is not told again. Timetable asks for the moment once the celebration is dismissed, or at once when there is none: asking in the same turn as it opens the celebration could show the moment for an instant when the data arrives before the overlay is attached.

The Share button in the header gets no guide moment. Its emphasis follows from the hype levels alone, so nothing has to be remembered on the device, and it does not flicker while the fan taps through the dots.

### 7. No separate link preview for a shared tier list

The proposal page suggested a link preview image for a shared tier list. It is left out: every share carries the image itself, and the address stays the Welcome address, which already has the site-wide preview. A preview per campaign would need Caddy or the backend to serve different HTML by query parameter, for the one case where a person copies the address without the image.

### 8. Analytics events

All are sent by the frontend. They carry no artist id, concert id or other fan detail. `share.preview.opened` is sent once the preview has read its content, since `item_count` is not known before; an opening whose read fails is reported only when a retry succeeds.

| Event | Properties | Answers |
|---|---|---|
| `share.preview.opened` (new) | `kind` (`tier`, `timetable`), `item_count`, `trace_id?` | How many fans get as far as seeing their image. `item_count` 0 is a fan sent to mark a concert |
| `tier.shared` (new) | `outcome` (`completed`, `cancelled`, `downloaded`), `artist_count`, `trace_id?` | How many tier lists are posted |
| `timetable.shared` (changed) | adds `images` (`poster`, `timetable`, `both`) | Which live lineup image fans post |
| `guide.shown`, `guide.acted`, `guide.dismissed` (changed) | `moment` gains `timetable.myArtists` | Whether the lit tab brings fans to My Artists |

Friends are the visits and sign-ups whose first campaign is `tier` or `timetable`.

### 9. Preview: yes

The release goes to the preview hostname first. The change reworks the steps after onboarding and adds a surface, and the part that matters, posting one or two images into X, LINE and Instagram, exists only on a real device.

### 10. Approval before archive: not asked again once the preview is approved

The change alters the UI, so approval is needed; the owner gives it on the preview (decision 9).

## Risks / Trade-offs

- [An app such as X may accept only one image, or drop the text, from the share sheet on Android. Not verified.] → The owner tries it on the preview. One image is the default and the hashtag and address are drawn in the image, so the release does not depend on it.
- [The catalogue may hold few concerts for 2027. Not measured.] → A lineup of one concert is still drawn. The tier list, which needs no concert, is the main image for new visitors.
- [A visitor from an advertisement opens the app inside X or YouTube, where sharing files may not work.] → `prepare-fan-web-for-public-launch` sends them to their own browser.
- [Hashtags are provisional.] → They are translation strings; changing them is a text change.
- [A guest loses the list image on Timetable.] → Decision 2. `timetable.shared` from guests before and after the release shows whether anyone used it.

## Migration Plan

1. The event catalogue merges first (frontend CI fails on an event that is not listed).
2. Frontend merges in the order of tasks.md. **A frontend release to the preview waits while `prepare-fan-web-for-public-launch` holds one** (v1.192.1 was a pre-release on 2026-12-11): the two would ship together.
3. Target: promoted to production by 2026-12-28.
4. **This change is archived after `prepare-fan-web-for-public-launch`.** Its deltas for route/timetable, global/page-help and the story modify requirements which that change adds. If the two meet in another order, `openspec archive` refuses.

Pre-release `v1.193.0` (frontend 4d509431) went to the preview hostname on 2026-12-12, when no other change held it. There a guest went from Welcome through Discovery and Timetable to the tier list preview, with no console error.

Rollback: release the previous frontend version. Nothing is stored.
