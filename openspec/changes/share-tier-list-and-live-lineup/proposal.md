## Why

A visitor who follows artists, sees their Timetable and even signs up has no reason to open the app again until a push notification arrives, and nothing they do in the app reaches anyone else. Two images that a fan wants to post give the fan something to come back and update, and bring the people who see the post to Welcome. One is a tier list of how far they would travel for each artist; the other is a festival-style picture of the concerts they plan to attend. Both must be live by the public launch at the end of December 2026, when people post their plans for 2027.

The first version reached the preview on 2026-12-12 and the owner rejected it on 2026-12-13. A new visitor was taught three things before seeing any value: the home-area sheet, a moment on the My Artists tab and a moment on the 🔥 dots. Right after following, every artist is at Nearby, so the first tier list had one full row. The image repeated its own title and carried a hashtag and an address that belong in the post. The review of the first visit also found four defects:

- the guest Tickets tab fails;
- two prompts to sign up appear at once;
- region codes appear for venues outside Japan;
- past concerts are counted as upcoming.

This revision fixes the information architecture of the first visit and those defects. The first version stays on frontend `main` and is changed from there.

The owner reviewed the revised preview on Android, did not approve it, and approved a further revision on 2026-12-15 (design.md decision 21): one tutorial screen for every guide, the home area asked on the Timetable only, a Tier view that looks like the image and shares it directly, cards that move at once, and Welcome for every guest. The list below states the behavior after that revision.

## What Changes

- **Two onboarding stories.** A visitor who arrives from a shared tier list goes from Welcome through Discovery straight to making their own tier list, and stays on it after the share; the Timetable is on the bottom navigation. Every other visitor keeps Welcome, Discovery, Timetable, and makes a tier list later from My Artists.
- **The home area is asked where it matters.** One router hook opens a home-area prompt on the routes that declare they need a home; only the Timetable does. The prompt replaces the sheet. It lights the Timetable's HOME column, shows empty cards where concerts will line up and puts the area choices at the bottom of the screen. Everyone chooses before going on: there is no 「あとで」. The concerts move into their columns once the home is chosen.
- **One tutorial screen for every guide.** The Welcome demo's coach mark and the guide moments' glow and line are replaced by one presentation, also used by the home-area prompt and help's replay: the screen dimmed except the target, the words appearing one at a time on a venue LED wall with an equalizer and notes. Each guide's conditions, the once-per-device rule and the guide events are unchanged.
- **My Artists gains a Tier view.** A swap tile, at the same position and size as Discovery's, switches between the list (🔥 dots) and the Tier view, and My Artists remembers the choice. The Tier view looks like the tier list image, with rows AWAY, NEARBY, HOME and 「画像に載せない」.
  - Moving an artist between the first three changes its hype, and each row says what it notifies. A card moves at once, with no long press; tapping the card and then the row still works.
  - 「画像に載せない」 keeps an artist off the image without changing its hype; it is kept on the device. Watch artists start there.
  - 「この Tier 表を Share」 under the rows hands the image straight to the device's share sheet, with no preview. The page header has no Share button.
  - The first time a fan who never set a hype opens the Tier view, one guide moment suggests moving an artist the fan would travel for to AWAY, and a finger shows the card being carried there.
- **Fewer interruptions.** The guide moments on the My Artists tab and on the 🔥 dots are removed. A guest gets no hype snack, because the sign-up banner is the one prompt to sign up on a screen.
- **Tier list image (遠征 Tier 表).** It shows the Tier view's rows and leaves out 「画像に載せない」. It carries the app's name and the title, and no hashtag, closing line or address; the hashtag goes into the post's text.
- **Live lineup images (参戦予定).** Timetable's share action makes a festival poster and a festival timetable of the concerts the fan marked in their Ticket Journey. They replace the list of the next 6 concerts. Guests no longer see the action, since they have no Ticket Journey. The images lose the hashtag, the closing line and the address, as the tier list does.
- **Share preview.** A new bottom sheet shows the two live lineup images before they are posted, so that the fan posts either one or both at once. The tier list has no preview.
- **Welcome greets a friend.** A visitor from a shared tier list reads 「あなただけの遠征 Tier 表を作ろう！」. A visitor from a shared Timetable reads no such line, and Welcome carries no line about the account.
- **Welcome for every guest.** `/` no longer sends a returning guest on to the Timetable (this reverses frontend#854).
- **Copy.** 推し and 地元 are not used in any Japanese copy or in the web app manifest, and `make lint` fails on them. The tier list image is titled 「好きなアーティストのためなら どこまで行く?」 and its HOME caption reads 「HOMEエリアなら」.
- **Fixes.**
  - A guest's Tickets shows the invitation instead of an error.
  - A venue outside Japan shows its country's name instead of a code.
  - Welcome's sample and Discovery's follow lookup ignore past concerts.
  - Two My Artists requirements describe a grid view that no longer exists; they are removed.

Out of scope:

- profiles, friends and comments;
- a public page per tier list;
- a record of past concerts;
- a weekly email;
- a fifth hype level;
- a separate link preview for shared tier lists (design.md decision 12).

**Measurement** (`docs/analytics/event-catalog.md`):

- new events: `share.preview.opened`, `tier.shared`, `my_artists.view.changed`, `home_area.prompt.shown` and `home_area.chosen`;
- changed events: `timetable.shared` gains `images`, and `tier.shared` gains `excluded_count`;
- guide moments: the guide events gain `myArtists.tier` and lose `timetable.myArtists` and `myArtists.hype`.

## Capabilities

### New Capabilities

- `components/infrastructure/fan/web/global/share-preview`: the sheet that shows the two live lineup images, lets the fan choose among them, and hands them to the device's share sheet.

### Modified Capabilities

- `components/infrastructure/fan/web/route/my-artists`: the list and Tier views, moving artists, 「画像に載せない」, the Tier view's guide moment, the direct share under the rows and the tier list image. Guests get no hype snack. The hype dots' guide moment, the list-only rule and the two grid-view requirements are removed.
- `components/infrastructure/fan/web/route/timetable`: the share action makes the live lineup images, for signed-in fans only; the home-area prompt replaces the sheet in the data-ready scenario.
- `components/infrastructure/fan/web/route/discovery`: 「次へ」 leads a friend from a tier list to the Tier view, and past concerts do not count as found.
- `components/infrastructure/fan/web/route/welcome`: the line for a friend; the sample shows no past concert; the demo's guide uses the tutorial screen; a returning guest is no longer redirected.
- `components/infrastructure/fan/web/global/home-area-selector`: one router hook and the in-place home-area prompt, on the Timetable only.
- `components/infrastructure/fan/web/global/signup-prompt-banner`: one sign-up prompt on a screen.
- `components/infrastructure/fan/web/global/i18n`: a code outside Japan shows its country's name; 推し and 地元 are rejected in Japanese copy and the manifest.
- `components/infrastructure/fan/web/global/celebration-overlay`, `global/guide-moment`, `stories/complete-onboarding`, `stories/sign-up-or-sign-in`: the home-area prompt replaces the home-area sheet.
- `components/infrastructure/fan/web/global/guide-moment`: every guide is the tutorial screen.
- `components/infrastructure/fan/web/global/coach-mark`: removed as a capability; the tutorial screen replaces it.
- `components/infrastructure/fan/web/global/concert-sheet`, `route/discovery`: their guide moments use the tutorial screen.
- `components/infrastructure/fan/web/global/app-shell`: the manifest's description and screenshot labels drop 推し.
- `components/infrastructure/fan/web/global/snack-bar`: snacks sit above My Artists' swap tile as above Discovery's.
- `components/infrastructure/fan/web/global/bottom-nav-bar`, `route/timetable`: the home-area dialog and coach marks they name are replaced.
- `components/infrastructure/fan/web/route/notifications`: a guest sent to Welcome stays there.
- `components/infrastructure/fan/web/global/page-help`: Timetable and My Artists help describe the images and the Tier view.
- `components/infrastructure/fan/web/global/analytics`: the filter of sensitive properties matches property names by their words. It was found to drop `timetable.shared`'s `images` while implementing.
- `stories/recommend-liverty-music-to-a-friend`: the tier list is one more thing a fan shares, and a friend from a tier list makes one first.

`route/timetable`, `route/welcome`, `global/page-help` and the story are also changed by `prepare-fan-web-for-public-launch`, which is still open; design.md "Migration Plan" states the archive order.

## Impact

- **frontend**: My Artists, Timetable, Discovery, Welcome, Tickets, the router, the tutorial screen, the home-area prompt, page help, the share library, area names, copy, the web app manifest and analytics events, changed from the first version on `main`.
- **specification**: the event catalogue and the specs.
- **backend, cloud-provisioning**: no change. Every value shown is already returned by an existing RPC, and `HypeSetBy` already exists.
