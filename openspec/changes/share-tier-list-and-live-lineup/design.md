## Context

See proposal.md for the motivation. This design was revised on 2026-12-14, after the owner rejected the first preview (pre-release `v1.193.0`, frontend 4d509431, merged to frontend `main` as [liverty-music/frontend#1272](https://github.com/liverty-music/frontend/pull/1272) and kept there). What the revision builds on, read on 2026-12-13 and 2026-12-14 on the preview hostname and in frontend `origin/main`:

- Right after following, every artist is at the default Nearby. A guest who pressed Share then got a tier list with one full row and two empty ones. Two guide moments in a row (the My Artists tab, then the 🔥 dots) were meant to fix this, and stacked on top of the celebration and the home-area sheet.
- The home-area sheet opens on arrival at the Timetable and My Artists with no explanation of what the home changes (`home-area-selector` "A person without a home is asked on the Timetable and My Artists").
- On My Artists after a guest's hype change, the hype snack with its 「Sign Up」 action sat above the sign-up prompt: two prompts to sign up at once.
- The guest Tickets tab shows 「読み込みに失敗しました」: `TicketService/List` and `ResaleListingService/List` answer 401 to a guest (`tickets-route.ts` `load`), while roam-app-as-guest "Guest navigates to Tickets after timetable" requires the empty state.
- Timetable cards show raw codes for venues outside Japan (`TW-TPE`, `SG-01`, `AU-VIC`, `AU-NSW`, `US-CA`, `US-NY`, `KR-41` seen on the preview): `displayName` in `src/entities/user.ts` returns the code when it is not a Japanese prefecture.
- `ConcertService.ListByArtist(s)` returns past and upcoming concerts (usecase list-by-artist "Past concerts included"). Timetable drops the past ones, but Welcome's sample does not (it showed July 2026 on 2026-12-13), and Discovery's follow lookup counts them: back number, whose only concerts were in September 2026, got 「開催予定のライブが見つかりました！」 and counted toward the onboarding progress.
- The campaign values of an arrival survive the move from an in-app browser to the device's browser (`BrowserHandoffGate.address`), and the first arrival of a tab is kept in sessionStorage until analytics reads it (`landing-visit-storage.ts`, which removes it on read).
- `HypeSetBy` (DEFAULT or FAN) exists on every follow: proto `entity/v1/follow.proto`, backend `followed_artists.hype_set_by`, and `hypeSetBy` on a guest's follows kept on the device.

## Goals / Non-Goals

**Goals:**
- A first visitor reaches value before being taught anything, and each thing they are taught is taught where it acts.
- A friend who arrives from a tier list makes their own tier list within the first visit; any other visitor sees their Timetable first.
- A fan with many follows can choose which artists the tier list shows without changing whom they are notified about.
- Fixes for the defects the review found, and for every other instance of their class.

**Non-Goals:**
- A fifth hype level or any backend change: the four levels and `HypeSetBy` already carry what the Tier view needs.
- Storing an image, or anything about a share, on a server.
- Drawing with HTML-in-Canvas (decision 8).

## Decisions

### 1. Teach in place, after value, once

Every decision below follows one rule taken from published research on onboarding. NN/g found that people who read a tutorial before using a mobile app did not complete tasks more often than people who skipped it (70 participants: 91% and 94%), and recommends teaching at the moment of use instead ([Mobile-App Onboarding](https://www.nngroup.com/articles/mobile-app-onboarding/), [Mobile Tutorials](https://www.nngroup.com/articles/mobile-tutorials/)). Game tutorials teach one mechanic in the place it is used, with immediate feedback from the game itself ([Game Developer: immediate feedback](https://www.gamedeveloper.com/design/how-to-make-game-tutorials-better-immediate-feedback), [a hierarchy of learning](https://www.gamedeveloper.com/design/teaching-game-mechanics-a-hierarchy-of-learning)). So the revision removes the two guide moments that pointed elsewhere (the My Artists tab, the 🔥 dots), replaces the out-of-context home-area sheet with a prompt on the spot the home changes (decision 3), and keeps one moment, on the Tier view, whose feedback is the artist landing in AWAY (decision 6).

### 2. Two onboarding stories, chosen by how the visitor arrived

| Arrival | Story |
|---|---|
| `utm_source=share` and `utm_campaign=tier` | Welcome → Discovery → 「次へ」 → My Artists, Tier view → Share, on the Tier view; the Timetable is one tap away on the bottom navigation |
| anything else (advertisements, search, a live lineup image, a direct visit) | Welcome → Discovery → 「完成しました！」 → Timetable; the tier list comes later from My Artists |

A friend who saw a tier list came to make one; showing them the Timetable first delays the thing they came for. A visitor from an advertisement came for concert alerts, which the Timetable shows. The story is chosen once, from the campaign values of the tab's first arrival, and kept on the device with the onboarding state until onboarding completes, because the landing visit itself is removed when analytics reads it. The onboarding state stays one latched yes/no (complete-onboarding): the story only changes where Discovery's link leads, and every screen stays reachable. The share does not move the fan on (decision 24): the friend stays on the Tier view, as after closing the share, and onboarding completes when they reach the Timetable by the bottom navigation.

### 3. The home area is asked by one router hook, on the spot it changes

Two screens need the home area (the Timetable places concerts by it; the Tier view's HOME row means it. Decision 21 later removed the Tier view's ask: only the Timetable needs it), and both asked for it with their own code. Each route now declares `needsHomeArea` in its route configuration, and one router hook checks the home on every navigation to such a route and opens the home-area prompt. A new screen that needs the home declares it; no screen checks it itself.

The prompt replaces the sheet. It dims the screen except the spot whose meaning the home sets (the Timetable's HOME column; decision 21 removed the Tier view's row and the list view's dot), places its line and the existing `home-area-selector` beside the spot without covering it, and on the Timetable lets the concert cards fly into their columns once the home is chosen, so the fan sees what the choice did. It keeps the sheet's rules for who may close it, and it counts as an interruption for guide moments and the celebration, as the sheet did. The selector component is unchanged; only its container changes.

### 4. My Artists has two views; the Tier view is where hype is set for the tier list

The first design kept the 🔥 dots as the only control and drew the tier list from them. The preview showed the cost: the fan cannot see the tier list while setting it, so a guest pressed Share with everyone in NEARBY. The Tier view shows the rows of the image and lets the fan move artists between them; a move between AWAY, NEARBY and HOME is a hype change, saved exactly as a change with the dots, so there is one hype and two ways to set it. Each row states what its level notifies, so the fan learns the hype levels from the place they are set, and the move needs no snack.

Moves work by dragging or by tapping the artist and then the row; the tap path satisfies WCAG 2.5.7 (Dragging Movements), which the first design cited against dragging alone. The two views switch with a swap tile modelled on Discovery's, and the last view is remembered as on Discovery. The Tier view carries the share under its rows, so the fan always sees and can adjust the rows before posting; the list view offers no share (decision 21).

There is no 「未分類」 row. An earlier draft of this revision put new follows there so that the fan would have to place each one; the owner rejected it because many artists rightly stay at Nearby, and forcing an action for each is the cost a tier list should not have. New follows stay at the default Nearby and need no action.

### 5. 「画像に載せない」 is kept on the device, apart from hype

A fan with 30 follows may want a tier list of the 10 they care to show, without turning off the alerts for the other 20. 「画像に載せない」 holds those artists and Watch artists (Watch means no alerts, and posting "I would not go" is awkward). Which artists are kept off is a choice about one image, not about notifications, so it is kept on the device, for guests and signed-in fans alike, and is not sent to the server. It survives sign-up on the same device. A new device starts with no artist kept off; the image still shows only the artists the fan follows at Home, Nearby or Away.

### 6. One guide moment, on the Tier view

The Tier view's moment `myArtists.tier` lights the first artist under NEARBY (under HOME when NEARBY is empty) with 「遠征してでも会いたいアーティストは AWAY へ！」 (decision 21) when no follow has `HypeSetBy` FAN. Using `HypeSetBy` instead of "every level is Nearby" means a fan who once chose Nearby on purpose is not told again. The moment follows guide-moment as it is: it never blocks, so Share works while it shows, and any tap elsewhere ends it. The page shown to the owner had a 「あとで」 link in the bubble; it is left out because guide-moment forbids buttons in a moment and a tap anywhere already does what 「あとで」 would. The moments `timetable.myArtists` and `myArtists.hype` are removed (decision 1).

### 7. The live lineup replaces the list of 6 concerts, for signed-in fans only

Timetable keeps one share action with one meaning: the concerts the fan plans to attend. A guest has no Ticket Journey, so for a guest the lineup is always empty; the first design showed guests a preview that only said how to mark a concert. Account-only features are hidden from guests (roam-app-as-guest), so the action is now hidden for guests, who share the tier list instead.

The festival timetable's columns follow hype, not distance. A column per distance would show which region the fan lives in. The year changes to the next one in December, because that is when people post plans for the new year.

### 8. Images are drawn with Canvas 2D, before the tap

Each image is 1080 × 1350 px (4:5). The preview draws every image when it opens, shows the resulting PNG itself, and hands over the same `File` on the tap. Drawing after the tap, as today, risks losing the transient user activation that `navigator.share()` requires, and the fan would see something other than what is posted. Each drawing waits for its fonts (`document.fonts.load`): Anton, which the virtual ticket already bundles, and Noto Sans JP.

The samples hold 8 artists and 9 concerts. For any other amount the lineup images follow one rule: **lay the content out at the sample's sizes, and when it is taller than its area, scale every height and font in the area by the same factor until it fits.** The factor is 1 for the samples' own data, so they come out unchanged. The floor is 24 px for an artist's name (the sample's `fit` stops at 18) and 18 px for a caption; a name still too wide is cut with 「…」, and a caption that would fall below the floor is left out, except a concert's date and venue, for which the 12-concert limit leaves room.

| Image | Area | Content that is laid out |
|---|---|---|
| Festival timetable | y 446 to 1310 | One line per concert: a month takes as many lines as its fullest column. All 12 months are named (the sample names 8). |
| Festival poster | y 372 to 1288 | From the bottom up: the 「チケット狙い中」 band, 3 concerts a line, then the Paid artists, with one size for each of AWAY, NEARBY and HOME (the sample draws the last two alike). Because the whole stack is scaled together, the band never meets the names. An artist with several concerts has the name once and one line of date and venue for each. |

Porting showed two places where the rules above and the sample's own data disagree (compared pixel by pixel on 2026-12-11; both images match the sample exactly but for the first):

- On the poster a HOME name is 58 px, smaller than a NEARBY one (70 px), because the spec draws a name larger the higher the hype level. In the sample this changes 「sumika」 alone.
- In the lineup images a name too wide for its place shrinks to 18 px, not 24 px, before it is cut, and a date line to 16 px: at 24 px the sample's 「ずっと真夜中でいいのに。」 would be cut, and its longest date line needs 16 px.

In the tier list the three rows are equal, as in the sample, until the tiles of one row would be too low for a 24 px name; that row then takes height from the others, and its neighbours' level names scale with their height. Sizes are settled while porting (task 3.1), where each case is drawn and looked at; the requirement to meet is that no text overlaps and the sample's own data comes out unchanged.

HTML-in-Canvas would let the images reuse the app's CSS, as the virtual ticket already does where it is available. [Chrome ships it from 157](https://developer.chrome.com/blog/html-in-canvas). [WebKit](https://github.com/WebKit/standards-positions/issues/630) and [Mozilla](https://github.com/mozilla/standards-positions/issues/1076) are still discussing it (both read on 2026-12-11), and the fan app supports the latest Safari and Firefox, so the images would need the Canvas 2D drawing as well. Each drawing is one function from plain values to a canvas, so it can be replaced later.

**The images look exactly like the samples in [`references/samples.html`](references/samples.html)**, which the owner asked for on 2026-12-11. Its `poster`, `grid` and `tier` functions draw them on the same 1080 × 1350 px canvas; the implementation ports those functions, keeping the layout, colours, fonts, background, crowd and wording, and replaces only the sample artists and concerts with the fan's own. A difference is allowed only for what the samples do not show: the count of what was left out, English text, other years, and the amounts below. The preview sheet and the header control follow the mock-ups in the same file for content and arrangement, and Material 3 and the app's tokens for measures. The artists' dates and venues in the file are invented.

**What the images no longer carry (revision of 2026-12-14).** The first preview drew the hashtag, a closing line (「君はどこまで行く?」, 「君の2027年は?」) and `liverty-music.app` at the bottom of every image. The owner rejected them: the hashtag belongs in the post's text, where X and Instagram make it a link, the closing line repeats the title, and the app's name is already at the top while the address is the post's link. All three images lose them, and the rows (tier list) or the concerts (lineup) take the freed height; the samples' layout is otherwise kept. This is the one deliberate difference from `references/samples.html`. The tier list's rows are 288 px high and end at y 1256, the lineup areas are those of the table above, and the line that counts what was left out sits below them.

### 9. Where each value comes from

| Shown | Read from |
|---|---|
| Artist name, hype level, who set the level | signed-in: `FollowService.List`; guest: the follows kept on the device |
| Artists kept off the tier list | the device (decision 5) |
| Concert date, artist, venue | `ConcertService.ListFollowed` |
| Paid, Tracking, Applied, Unpaid | `TicketJourneyService.List` |

Timetable's route holds these already, but its filtered list is what the screen shows; the images read the unfiltered date groups.

### 10. One preview component, opened with a list of images

`share-preview` is a component on `bottom-sheet`. Its caller passes the images (a name, a text alternative and a draw function each), the hashtag text, the address, and the kind for analytics. It knows nothing about tiers or concerts. `shareFile` changes to accept one or more files and to download all of them when the browser cannot share files.


### 11. The celebration counts as an interruption

Unchanged from the first design and already shipped: the celebration overlay itself tells `PromptCoordinator` that it is open, from opening until its exit has finished, and closes on `click` alone. With the moment to My Artists removed, this now protects the Tier view's moment and the home-area prompt's order instead.

### 12. No separate link preview for a shared tier list

The proposal page suggested a link preview image for a shared tier list. It is left out: every share carries the image itself, and the address stays the Welcome address, which already has the site-wide preview. A preview per campaign would need Caddy or the backend to serve different HTML by query parameter, for the one case where a person copies the address without the image.


### 13. One sign-up prompt on a screen

The sign-up card is shown to every guest on the Timetable and My Artists. The hype snack's 「Sign Up」 action for guests duplicated it, so guests get no hype snack; in the Tier view nobody does, because the rows say what each level does. The rule is written once, in prompt-card, so that a later surface does not add a second prompt.

### 14. Defects found in the review, by class

| Class | Instances found | Fix |
|---|---|---|
| A guest screen reads an RPC that needs an account | Tickets (`TicketService/List`, `ResaleListingService/List`) | A guest's Tickets reads nothing from the server and shows the invitation. Task 10.4 searches every route a guest can open for the same class. The search found the same reads on an order, the lottery entries and the resale entries opened by address (measured on 2026-12-14 by opening every route as a guest, `e2e/functional/guest-account-reads.spec.ts`); those screens and the checkout and entry forms name in the route table where a guest goes, and the auth hook sends them there. A guest is a device with no stored session, not `isAuthenticated`, which is also false for an offline fan whose token expired (app-shell "A guest's screen reads nothing that needs an account"). |
| A code shown where a name is expected | `displayName` and `translationKey` for codes outside Japan (concert cards, the concert page, Discovery's Concerts view) | A code outside Japan shows its country's name through `Intl.DisplayNames` with `type: 'region'`; every caller of both functions is checked. |
| Past concerts read as upcoming | Welcome's sample, Discovery's follow snack and onboarding progress | Concerts before today's date in Japan are dropped where these read `ListByArtist(s)`; the Timetable already does. |
| Two prompts to sign up at once | the guest hype snack | Decision 13. |

### 15. Analytics events

All are sent by the frontend. They carry no artist id, concert id or other fan detail.

| Event | Properties | Answers |
|---|---|---|
| `share.preview.opened` | `kind` (`tier`, `timetable`), `item_count`, `trace_id?` | How many fans get as far as seeing their image |
| `tier.shared` (changed) | `outcome`, `artist_count`, adds `excluded_count`, `trace_id?` | How many tier lists are posted, and whether fans use 「画像に載せない」 |
| `timetable.shared` | `outcome`, `concert_count`, `images`, `trace_id?` | Which live lineup image fans post |
| `my_artists.view.changed` (new) | `view` (`list`, `tier`), `source` (`swap_tile`, `share_button`, `onboarding`), `trace_id?` | How fans reach the Tier view |
| `home_area.prompt.shown` (new) | `surface` (`timetable`, `my_artists`), `is_onboarding`, `trace_id?` | How many people are asked for a home, and where |
| `home_area.chosen` (new) | `surface` (`timetable`, `my_artists`, `settings`), `is_onboarding`, `trace_id?` | How many of them answer (with the event above, where they stop) |
| `guide.shown`, `guide.acted`, `guide.dismissed` (changed) | `moment` gains `myArtists.tier` and loses `timetable.myArtists` and `myArtists.hype` | Whether the Tier view's moment leads to a move |

Friends are the visits and sign-ups whose first campaign is `tier` or `timetable`.

### 16. Preview: yes

The release goes to the preview hostname first, as before. The revision reworks the first visit for every new visitor and adds a screen; the owner rejected the first preview, and the part that matters (the first visit on a phone, and posting into X, LINE and Instagram) exists only on a real device.

### 17. Approval before archive: not asked again once the preview is approved

The change alters the UI, so approval is needed; the owner gives it on the preview (decision 16).

### 18. Findings while building the prompt (frontend#1284)

- The prompt's component is fetched when a screen first asks for the home, so most visits do not download it. The start-up JavaScript is within its 430 kB budget by about 1 kB; the Tier view of section 9 has to be fetched the same way.
- A prompt that cannot be fetched (offline, or the chunk replaced by a deploy) is logged and the screen goes on without asking. A screen opened meanwhile gets its own attempt.
- My Artists with no follows has no Home dot, so it asks nothing and releases the screen once an empty load succeeds.

### 19. Findings while building the Tier view and the tier list story

- FollowService.List does not return who set a hype level, so for a signed-in fan the Tier view's moment treats a level other than the default as chosen by the fan. A guest's follows say who set it, as decision 6 assumes.
- The 430 kB start-up budget holds by fetching the Tier view, the share preview and the follow-limit sheet outside the start-up download. The follow-limit sheet is fetched right after the first screen: fetched at the first refusal, it appeared late and the next tap closed it.
- The story is chosen at start-up from the first arrival's campaign values and kept in `onboarding.story`.
- Discovery's 「次へ」 link is named 「次へ Tier 表を作る」, because a name without the visible text fails WCAG 2.5.3 (the standard story's link is named the same way).
- The locale wrote half-width parentheses in 「画像に載せない (Hype はそのまま)」, where the my-artists spec showed full-width ones. Decision 24 removes the note, so the difference is gone.

### 20. Findings while fixing the images, the guest screens and the dates

- A card took its prefecture name in Japanese whatever the display language; it now follows the display language.
- A home area whose code has no known country shows as not set in Settings, never as the code or an empty line.
- A guest's screen is decided by `hasStoredSession`, not `isAuthenticated`: an offline fan with an expired token is not a guest.
- On the preview, the home-area prompt covered the head of the Tier view's HOME row: the panel's height was limited by the screen, not by the space beside the spot. Each placement now takes that space (`position-area`) and scrolls what does not fit (liverty-music/frontend#1289).

### 21. Owner's Android review of the preview (approved 2026-12-15)

The owner reviewed the preview on Android, did not approve it, and approved this revision. It supersedes the parts of decisions 2, 3, 4, 6, 8 and 10 that it contradicts. The approved prototype of the tutorial screen is `references/tutorial-screen.html`; its look, timing and sound are the reference.

**One tutorial screen for every guide.** The Welcome demo's coach mark, every guide moment (`discovery.follow`, `discovery.swap`, `concerts.filter`, `sheet.notify`, `myArtists.tier`), the home-area prompt and the help's replay use one presentation, and the two earlier surfaces (coach mark; glow and line) are removed. Why: three looks did not read as one tutorial, and one component needs no onboarding branch.
- The screen is dimmed except the target, which keeps a brand-accent border and glow.
- The words are on a venue LED wall flown from a truss with lamps, between two line arrays. Characters appear one at a time (68 ms, 320 ms between lines), each popping in white, then yellow, then white with a pink glow.
- An equalizer under the words moves while they appear and keeps moving the same way afterwards.
- Each character that is not punctuation or a space plays a soft electric-piano note on a pentatonic walk, and a short phrase ends the line. The sound follows the app's Sound Effects setting and volume, and is silent until the fan has interacted with the page.
- A tap on the screen shows the whole line at once. A screen reader gets the whole line from the start. With reduced motion there is no animation and no sound.
- A tap on the dimmed area closes the guide and still reaches the page. Only the home-area prompt stays until an area is chosen.
- On the Tier view, a finger shows a card being carried to AWAY.
- Each moment's conditions, the once-per-device rule and the analytics events are unchanged.

**The home area is asked on the Timetable only.** My Artists does not need it to set a hype level, so it no longer asks, and its row and dot spots and their two lines are removed. 「あとで」 is removed: everyone chooses before going on; the Settings sheet can still be closed. The line is 「あなたの HOME を選択してね。HOMEで開催されるライブがここに並ぶよ！」. The HOME column is the lit target and shows empty cards where lives will line up; the choices are at the bottom of the screen, full width.

**The Tier view looks like the share image.** Title, a coloured level column on the left, and equal-sized artist cards in two columns from the left; a lone card is not stretched, in the image either. 「画像に載せない」 stays below. Under the rows, 「この Tier 表を Share」 opens the share sheet of the device directly (the image is drawn beforehand; a browser that cannot share files downloads it). The page header's Share button and the tier list's preview sheet are removed, so `share.preview.opened` is no longer sent for the tier list. The Timetable keeps its preview sheet, because there are two images to choose from.

**Moving a card starts at once.** Pointer Events with `touch-action: none` on the card and pointer capture; no long press. HTML Drag and Drop is not used: its standard does not define how a touch drag starts and a page cannot control it. Tap-then-row stays.

**The swap tile** has one position and size on Discovery and My Artists: Discovery's.

**No redirect for a returning guest.** `/` shows Welcome to every guest; this reverses frontend#854. A person who installed the app is expected to have an account.

**Copy.** Welcome: 「あなただけの遠征 Tier 表を作ろう！」 (the Timetable's line was removed by decision 24). Tier guide: 「遠征してでも会いたいアーティストは AWAY へ！」. Image title: 「好きなアーティストのためなら」; HOME caption: 「HOMEエリアなら」; 「全国どこでも」 stays. 推し and 地元 are not used in any Japanese copy or in the web app manifest, and `make lint` fails on them.

**Supported browsers** are the latest Safari and Chrome. The specs already say so; the frontend's AGENTS.md drops Firefox. Fallbacks that only Firefox needs are removed in a separate pull request, each after checking Safari.

### 22. Findings while building the Android review

- The tutorial's lamps are written out one by one in the SVG: an interpolated `transform` on an SVG element fails in Aurelia rc.2 (`Cannot set property transform of SVGGraphicsElement`).
- A custom property is set on an element with `style=`; a `css=` with no interpolation renders an attribute that the browser ignores. The home-area prompt's lit box sat at the corner of the screen until the Playwright test compared their positions.
- To keep the lit HOME column clear of the words at 320 px and 375 px, it shows 3 empty cards and the panel of choices is at most 36% of the screen's height.
- An artist's name takes up to two lines of its card in the Tier view; with one line, names such as "back number" were cut off at 360 px.

### 23. Marking concerts by tearing tickets replaces the empty preview's sample (approved 2026-12-17)

The owner rejected the sample of pressing the notification button shown by the empty preview, and approved an interactive HTML prototype instead: paper tickets stacked like a card deck, torn to the right to mark Tracking and thrown to the left to skip. It is a screen of its own, not a sheet. Skips are not stored: Ticket Journey has no status for them, and a skipped ticket only goes to the back of the stack. The ticket reuses the virtual ticket's inks, faces and layout, not the `virtual-ticket` component, which draws a purchased Ticket with its holder's details, a back side and WebGL effects. The paper sounds are synthesised in the audio engine (no audio asset), following the fan's sound setting. With no Paid concert the poster draws the marked concerts as its line-up, so that three torn tickets do not give a nearly empty poster. The owner then found the outlined names poor and the poster bare, and decided on 2026-12-18 that every concert, Paid or not, is drawn in one style (names with their glow, cards filled), and that a poster of 4 artists or fewer is laid out one artist to a line and grown to fill its room. This revises the rule of decision 8, "scale down only": it holds for 5 artists or more, where the samples' sizes already fill the area. The research on festival posters found the convention (the headliner largest, each tier smaller) but nothing on filling a sparse poster, so the growth is a design judgment, checked on rendered posters of 1, 3 and 4 artists. Ships through a preview (decision 16).

### 24. Owner's check of production on Android (2026-12-18)

The owner opened the released frontend on Android and decided four changes. They supersede the parts of decisions 2, 21 and the Welcome copy that they contradict.

- **Welcome carries no line about the account and no Timetable line.** 「アカウント不要・30秒で体験」 and 「あなただけのタイムテーブルを作ろう！」 are removed because they squeezed the sample timetable's area. The tier list line 「あなただけの遠征 Tier 表を作ろう！」 stays for a friend from a shared tier list. The requirement "Guest-Friendly Welcome Copy" is removed.
- **A tutorial screen never covers what it explains.** On Discovery the LED wall stood over the first row of the bubble field, which is the target of 「気になるアーティストをタップしてフォローしよう！」. The wall now ends where a target that fills the screen begins, over the page header and the search bar, and runs off the top of the screen if it is taller than the room above. Every other guide puts the wall in the half of the screen the target is not in, and the rule "no part of the LED wall lies over the target" holds for all of them (global/guide-moment "The words do not cover the target").
- **The kept-off row has one label.** 「（Hype はそのまま）」 is removed because a first-time visitor cannot understand it, and the row name 「載せない」 and its description 「画像に載せない」 become the single label 「画像に載せない」. The help's explanation of the row still says that its artists keep their Hype.
- **A share does not move the fan.** After the friend shares the tier list, My Artists stays on the Tier view, as when the share is closed without posting. The Timetable stays on the bottom navigation, and onboarding completes when the friend reaches it there (stories/complete-onboarding). This follows the rule that onboarding forces no navigation.

## Risks / Trade-offs

- [An app such as X may accept only one image, or drop the text, from the share sheet on Android. Not verified.] → The owner tries it on the preview. With the hashtag only in the text, an app that drops the text posts the image without the hashtag; the image still names the app at the top.
- [The catalogue may hold few concerts for 2027. Not measured.] → A lineup of one concert is still drawn. The tier list, which needs no concert, is the main image for new visitors.
- [A friend who opens the shared address in a new tab later, without campaign values, gets the standard story.] → They can still make a tier list from My Artists; the standard story is not worse than before.
- [「画像に載せない」 does not follow a signed-in fan to a new device.] → Decision 5: the image is the only thing it changes, and the new device shows every followed artist at its level.
- [Hashtags are provisional.] → They are translation strings; changing them is a text change.

## Migration Plan

1. The event catalogue merges first (frontend CI fails on an event that is not listed), with the removed moments taken out.
2. Frontend works from `main`, which already holds the first implementation (#1272); the revision's tasks change that code. **Any frontend release from `main` before the revision lands ships the rejected first version**: no frontend release is cut for other work until section 11 of tasks.md, unless the owner asks for one.
3. A frontend preview waits while `prepare-fan-web-for-public-launch` holds one.
4. Target: promoted to production by 2026-12-28.
5. **This change is archived before `prepare-fan-web-for-public-launch` and `add-playful-motion-to-fan-web`** (the owner's decision of 2026-12-20: there is no functional dependency, only overlapping requirement text, and whichever change archives second merges its copies with the text of the first). The two others therefore merge their copies of these requirements with this change's text after it is archived: from `prepare-fan-web-for-public-launch` "Share an image of upcoming concerts" and "Shared addresses name the share" (both added there and modified here) and "Page-specific Help Content" (modified by both); from `add-playful-motion-to-fan-web` "Concert sheet" (removed there) and "Two-Tier Celebration Overlay" (modified by both). `unify-fan-web-ui-with-m3` was archived on 2026-12-20 and this change's copies of the requirements it also changed were merged with its text then; the rule for sign-up prompts moved to `global/prompt-card`, because that change replaced the banners with prompt cards.

   The delta of "Page-specific Help Content" says every sheet ends with the 困ったときは section, because production shows it (`pageHelp.support.title` in the Japanese translation of frontend v1.205.0, rendered at the end of `page-help.html`). Its own requirement, "Help ends with how to reach support", is added by `prepare-fan-web-for-public-launch`, which is not archived yet, so this delta does not refer to it: the living spec holds no reference that resolves to nothing.

Pre-release `v1.193.0` (frontend 4d509431) went to the preview hostname on 2026-12-12, when no other change held it. There a guest went from Welcome through Discovery and Timetable to the tier list preview, with no console error. The owner rejected it on 2026-12-13 for the reasons in Context.

Rollback: release the previous frontend version. Nothing is stored on a server; 「画像に載せない」 is kept on the device and ignored by an older version.

@spec-manual components/infrastructure/fan/web/global/i18n "Registry of deprecated terms maintained in this spec" -- the registry is the table of this spec; no code reads it, and the lint test verifies the two terms it lists, so a reviewer reads the table when the requirement changes
@spec-manual components/infrastructure/fan/web/global/i18n "Adding a new deprecated term" -- a rule for how the team edits this spec; the lint test then fails on the new term, and a reviewer checks that its row was added alongside
