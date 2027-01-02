# Fan web: onboarding story map and guide moments

This document maps a fan's first sessions in the fan web app: the steps of
each activity, the surfaces that interrupt them, the guide moments that point
to a feature, and the places where fans stop. It was written for the OpenSpec
change `add-fan-guide-moments` and outlives it, as
`organizer-console-story-map.md` does for the organizer console.

It describes the app as the specs under
`openspec/specs/components/infrastructure/fan/web/` and `openspec/specs/stories/`
define it, together with the delta specs of an open change under
`openspec/changes/` where this map already shows that change. App words are
quoted in Japanese, exactly as the Japanese app shows them.

When an onboarding step, an interruption or a guide moment changes, update this
document in the same change.

## Who is involved

| Actor | Role in the stories |
|---|---|
| Guest | A visitor with no account. Follows artists, keeps a home area, hype levels and the artists kept off the tier list on the device, sees the Timetable and makes a tier list. Has no ticket journey, no push and no live lineup images. |
| Signed-in fan | A fan with an account. Everything a guest does, plus the Concerts view, ticket journeys, push and the live lineup images. |
| Liverty Music | Finds the followed artists' concerts and pushes new concerts and ticket sale reminders. |
| Hosted login | Zitadel's sign-up and sign-in pages, reached from a 「Sign Up」 or a log-in control. |

## Words used here

| Word | Meaning |
|---|---|
| Onboarding | The first-run state of a fan. It ends, once, at the first Timetable with a home area, loaded concerts and at least one follow, or at sign-in or sign-up. |
| Hype | How far a fan would go for an artist: Watch, Home, Nearby or Away. A new follow starts at Nearby. It decides which new concerts are pushed. |
| Tier view | The view of My Artists with the rows AWAY, NEARBY, HOME and 「載せない」. Moving an artist between the first three changes its hype; 「載せない」 keeps it off the image without changing its hype. |
| Tier list image | The image of the Tier view's AWAY, NEARBY and HOME rows that a fan posts. |
| Live lineup images | A festival poster and a festival timetable of the concerts the fan marked in their ticket journey. |
| Share preview | The bottom sheet that shows the live lineup images before the fan posts them. |
| Tutorial screen | The presentation every guide uses: the screen is dimmed except the lit target, and the words appear one character at a time on a venue LED wall. |
| Home-area prompt | The tutorial screen on the Timetable that asks for the home area, with the HOME column lit and the areas at the bottom. |
| Guide moment | One tutorial screen for one feature, shown once per device. It never blocks the page. |

## Two onboarding stories

How the visitor first arrived decides where onboarding leads. A friend who saw a
shared tier list came to make one; everyone else came for concerts. The story is
chosen once, from the first arrival's campaign values, and forces no
navigation: every screen stays reachable from the bottom navigation.

```mermaid
flowchart TD
    W[Welcome] --> D[Discovery: follow artists]
    D --> Q{Arrived from a shared<br/>tier list?}
    Q -- "no: 「完成しました！」" --> T[Timetable]
    T -.-> L[My Artists: tier list, later]
    Q -- "yes: 「次へ」" --> V[My Artists: Tier view]
    V --> S[Share the tier list]
    S -. "by its tab" .-> T2[Timetable]
```

| Story | Arrival | Order |
|---|---|---|
| Standard | Advertisements, search, a shared live lineup image, a direct visit | Welcome → Discovery → Timetable; the tier list comes later from My Artists |
| Tier list | `utm_source=share` and `utm_campaign=tier` | Welcome → Discovery → Tier view → Share → Timetable |

A friend stays on the Tier view after sharing, or after closing the share sheet
without sharing, and reaches the Timetable from its tab.

## Story map

The scores are an **estimate**, read from the specs and from walking first
sessions through the code, of how easily a fan gets through a step without
help: 5 means the screen says everything needed, 1 means fans do not find it.
They are not measurements; PostHog's events and session recordings are what
confirm them. The scores of the home-area prompt, the Tier view and sharing are
estimates from the specs alone: nobody has walked them in the app yet. Steps
scored 1 or 2 are under [Where fans stop](#where-fans-stop).

### Backbone

The activities of the first sessions, in the order a fan on the standard story
meets them. A friend from a tier list does 推しを見せる before タイムテーブルを見る.

```mermaid
journey
    title A fan's first sessions (scores are an estimate)
    section 知る
      Read Welcome and its demo: 4: Guest
      Tap [Get Started]: 5: Guest
    section アーティストを集める
      Follow by tapping a bubble: 4: Guest
      Follow from search: 4: Guest
      See the progress ring fill: 4: Guest
    section タイムテーブルを見る
      Choose the home area in place: 4: Guest
      Read the light celebration: 5: Guest
      Open a concert: 4: Guest
    section 推しを見せる
      Open the Tier view: 3: Guest, Signed-in fan
      Move an artist to AWAY: 4: Guest, Signed-in fan
      Share the tier list: 4: Guest, Signed-in fan
    section チケットを逃さない
      Press 🔔 on a concert: 4: Guest, Signed-in fan
      Choose Sign Up in the dialog: 4: Guest, Hosted login
    section 登録して通知を受け取る
      Sign up from the quest ticket, the card or 🔔: 4: Guest, Hosted login
      Turn push on: 3: Signed-in fan
    section 近くのライブを探す
      Open the Concerts view: 4: Signed-in fan
      Change the area and the period: 3: Signed-in fan
      Follow from a nearby concert: 4: Signed-in fan
    section 参戦予定を見せる
      Share the live lineup images: 3: Signed-in fan
```

### 知る (Welcome)

Source: `route/welcome`, `global/guide-moment`, `global/browser-handoff`.

- Welcome's demo plays a mock push notification, then an interactive timetable
  of upcoming concerts only. Its guide, a tutorial screen, lights the first
  card. A returning guest sees Welcome again; nothing redirects them.
- A card opens the real concert sheet, which on Welcome shows no 🔔 button, no
  push line and no guide moment (route/welcome "Card opens the real detail view").
- A friend from a shared tier list reads what they can make next to [Get Started]:
  「あなただけの遠征 Tier 表を作ろう！」. A friend from a live lineup image reads no such line.
- [Get Started] starts onboarding on Discovery. In the in-app browser of a
  social or messaging app, the handoff dialog first offers the usual browser.

### アーティストを集める (Discovery, artist bubbles)

Source: `route/discovery`, `stories/complete-onboarding`.

```mermaid
journey
    title アーティストを集める (scores are an estimate)
    section First visit
      Bubbles appear with names: 5: Guest
      Guide moment on the bubble field: 4: Guest
      Tap a bubble to follow: 4: Guest
    section More
      Search by name: 4: Guest
      Genre chips: 3: Guest
      Progress ring becomes its link: 4: Guest
```

- A fan who follows no artist gets the bubble field's guide moment once the
  first name shows: 「気になるアーティストをタップしてフォローしよう！」.
- Each follow that finds upcoming concerts shows a snack: the artist has
  concerts.
- The onboarding progress ring at the trailing end of the page header
  (「完成まで」 and a percentage) becomes a link at 100%: 「完成しました！」 to the
  Timetable on the standard story, 「次へ」 to the Tier view on the tier list
  story.
- A guest sees no swap tile; `/discovery?view=concerts` opens the bubbles for
  a guest.

### タイムテーブルを見る (Timetable)

Source: `route/timetable`, `global/home-area-selector`, `global/celebration-overlay`,
`global/quest-ticket`, `stories/complete-a-quest`.

- With no home area, the home-area prompt dims the screen except the HOME
  column, which shows empty cards: 「あなたの HOME を選択してね。HOMEで開催されるライブがここに並ぶよ！」.
  Everyone chooses before going on. After the choice the concert cards fly into
  their columns. The home is asked only here.
- The light celebration: 「タイムテーブル完成！」 with the counts, once.
  Onboarding latches as completed on a meaningful arrival (at least one follow).
- An empty Timetable offers 「アーティストを探す」 (Discovery) and, to a
  signed-in fan only, 「ライブを探す」 (the Concerts view).
- Once onboarding is complete, up to three quest tickets stand among the concert
  cards, the first on the first date. Each offers one Quest (entity/quest), highest
  priority first: follow, sign-up, install, push, journey, hype, share-tier-list,
  share-lineup. A Quest the fan does from its ticket stamps and tears it.
  「あとで」 puts the ticket away until the next session.
- The Timetable has no prompt card, and a guest sees no share action.

### 推しを見せる (My Artists, the tier list)

Source: `route/my-artists`, `global/guide-moment`, `global/page-help`.

```mermaid
journey
    title 推しを見せる (scores are an estimate)
    section Open
      Find the Tier view: 3: Guest, Signed-in fan
    section Arrange
      Follow the finger in the guide: 4: Guest, Signed-in fan
      Move artists between rows: 4: Guest, Signed-in fan
    section Post
      Press Share: 5: Guest, Signed-in fan
      Choose an app and post: 4: Guest, Signed-in fan
```

- A swap tile, at the same place as Discovery's, switches between the list
  (🔥 dots) and the Tier view, and My Artists remembers the last view.
- The Tier view looks like the image it posts. An artist moves by dragging it,
  with no long press, or by tapping it and then the row; the move saves the hype
  as the dots do. Each row says which concerts are pushed at its level.
- When no follow has a hype level the fan set, the Tier view's guide moment says
  「遠征してでも会いたいアーティストは AWAY へ！」 and a finger shows a card
  being carried to AWAY.
- 「この Tier 表を Share」, under the rows, opens the device's share sheet with the
  image, the hashtag `#遠征Tier表` as text and the Welcome address with the tier
  list's campaign values, so a friend starts on the tier list story. A browser
  that cannot share files downloads the image.
- A signed-in fan's hype change with the dots shows a snack saying where new
  concerts are pushed. A guest gets none: the sign-up card is the one prompt
  to sign up.

### チケットを逃さない (concert sheet)

Source: `global/concert-sheet`, `stories/track-ticket-journey`.

```mermaid
journey
    title チケットを逃さない (scores are an estimate)
    section Guest
      Guide moment on 🔔: 4: Guest
      Press 🔔: 5: Guest
      Read the dialog and choose Sign Up: 4: Guest
      Back on the same sheet, tracking: 4: Guest, Hosted login
      Turn push on from the sheet or the quest ticket: 3: Signed-in fan
    section Signed-in fan
      Press 🔔: 5: Signed-in fan
      Set Applied, Unpaid, Paid or Lost: 3: Signed-in fan
```

- A fan with no journey at all, on a concert with no status, gets the 🔔 guide
  moment inside the sheet: 「気になるライブは見逃しNG！」.
- A guest's 🔔 opens 「おっと、まだアカウントを持っていないね？」 /
  「通知に必要なアカウントは無料ですぐに作成できるよ！」 with 「あとで」 and
  「Sign Up」. 「Sign Up」 starts sign-up that tracks the concert.
- After that sign-up the Timetable reopens the concert's sheet with no
  celebration. Push is then offered by the push line of the sheet and by the push
  quest ticket on the Timetable.
- The out-of-range notice offers to widen the hype level for a concert the
  level does not cover (「Sign Up」 for a guest's push offer).

### 熱量を伝える (My Artists)

Source: `route/my-artists`, `global/page-help`.

- The list view's 🔥 dots set the hype level of each artist. The help sheet
  explains them; no guide moment points at them.
- A signed-in fan's hype change shows the hype snack saying where new concerts
  are pushed.

### 登録して通知を受け取る

Source: `stories/sign-up-or-sign-in`, `global/quest-ticket`, `global/prompt-card`,
`global/notification-prompt`.

- Sign-up starts only from a control the fan chooses: the sign-up quest ticket on
  the Timetable, the sign-up card on My Artists, a Concert page, the 🔔 dialog's
  「Sign Up」, the out-of-range notice's 「Sign Up」, the follow-limit sheet, the Plan
  screen and Settings. While the card shows, no snack, other card or guide moment
  offers sign-up.
- A sign-up has no celebration or dialog of its own. A fan who signed up from the
  sign-up quest ticket comes back to the Timetable and sees it stamped and torn.
  The install and push quest tickets then offer the home-screen install and push.
- Seen guide moments stay seen, and artists kept off the tier list stay kept
  off, through sign-up and sign-in on the same device.

### 近くのライブを探す (Discovery, the Concerts view)

Source: `route/discovery`, `stories/find-concerts-nearby`.

- A signed-in fan whose onboarding is complete and who follows an artist gets
  the swap tile's guide moment the first time on the bubbles:
  「すぐに行けるライブも見てみよう！」.
- The first time the Concerts view shows its list or empty state, the action
  menu is lit by its guide moment: 「遠征するときはココを変更！」; the menu's filter item reads
  「エリアと期間を変える」.
- A concert sheet opened here offers 「Follow」 on the right of the artist name.

### 参戦予定を見せる (Timetable, the live lineup)

Source: `route/timetable`, `global/share-preview`.

- A signed-in fan's share action on the Timetable makes the two live lineup
  images of one year's concerts marked Paid, Tracking, Applied or Unpaid, the
  next year's from December.
- With no marked concert, the preview says to open one and get its ticket
  alerts, and offers no share button.
- The fan posts either image or both, with the hashtag (`#2027年参戦予定`) as
  text and the Welcome address with the timetable's campaign values.

## Interruptions

Every surface that appears over or beside a step without the fan asking for it.
A guide moment never shows while one marked **blocks moments** is open.

| Surface | Where | When | Blocks moments |
|---|---|---|---|
| Welcome demo guide | Welcome | The demo timetable becomes interactive | — (Welcome has no moment) |
| Handoff dialog | Welcome, and any screen with a follow | A guest with no follow, in an in-app browser, taps [Get Started] or follows | Yes |
| Onboarding progress ring | Discovery | A fan in onboarding, on the bubbles | No |
| Follow snack | Discovery | A follow finds upcoming concerts | No |
| Home-area prompt | Timetable | No home area | Yes |
| Light celebration | Timetable | First meaningful arrival in onboarding | Yes |
| Quest ticket | Timetable | Onboarding complete, no filter, a Quest to do | Only while a ticket is open |
| Sign-up card | My Artists | A guest | No |
| Install card | My Artists | A signed-in fan who is offered installing | No |
| Hype snack | My Artists, list view | A signed-in fan's hype change with the dots | No |
| Push offer | Concert sheet, hype snack | Push is off for this browser | No |
| Out-of-range notice | Concert sheet | The hype level does not cover the concert | No |
| 🔔 sign-up dialog | Concert sheet | A guest presses 🔔 | Yes |
| Help sheet | Discovery, Timetable, My Artists | Only from the action menu's help item | Yes |

The live lineup's share preview is a bottom sheet too, so it blocks moments, but
the fan opens it. Help never opens on its own; each help section with a moment ends with
「チュートリアル」, which replays it.

## Guide moments

A new fan is taught each thing where it acts, after they have seen something of
value. Each moment is one tutorial screen: the target lit, the rest dimmed, the
words on the LED wall; no steps. A tap on the dimmed area closes it and still
reaches the page. Each shows once per device; it counts as seen after 3 seconds
on screen or when the fan uses its target. Rules: `global/guide-moment`.

| Moment id | Screen | Target | Line | Shown when | Used when |
|---|---|---|---|---|---|
| `discovery.follow` | Discovery, bubbles | The bubble field's inner edge | 気になるアーティストをタップしてフォローしよう！ | The first name shows, and the fan follows no artist | The first follow, from a bubble or search |
| `discovery.swap` | Discovery, bubbles | The swap tile | すぐに行けるライブも見てみよう！ | Signed in, onboarding complete, at least one follow, never switched views on this device | The swap tile tap |
| `concerts.filter` | Discovery, Concerts view | The action menu button | 遠征するときはココを変更！ | The list or the empty state shows | The action menu opens |
| `sheet.notify` | Concert sheet (not Welcome) | The 🔔 button | 気になるライブは見逃しNG！ | A concert with no status, and no journey at all | The 🔔 press |
| `myArtists.tier` | My Artists, Tier view | The AWAY row down to the row of the artist to move (NEARBY, or HOME when NEARBY is empty) | 遠征してでも会いたいアーティストは AWAY へ！ | No follow has a hype level set by the fan | The first move in the Tier view |

They are reported as `guide.shown`, `guide.acted` and `guide.dismissed`
(`docs/analytics/event-catalog.md`).

## Where fans stop

Found by walking first sessions through the code and on the preview hostname,
with the fix the specs now hold.

| Where | What happened | Fix |
|---|---|---|
| Discovery | Nothing said that a bubble tap follows; help opened on its own and read like a manual | The bubble field's moment; help opens only from the menu |
| Discovery | The Concerts view hid behind an icon-only tile | The swap tile's moment |
| Concerts view | The area and the period hid behind the action menu | The filter's moment and the label 「エリアと期間を変える」 |
| Concert sheet | A guest's 🔔 jumped to hosted sign-up with no word of why | The 🔔 sign-up dialog |
| After a 🔔 sign-up | The fan came back to a confetti celebration and a notification step about new concerts, not the concert asked about | No celebration or dialog after a sign-up; the sheet's push line and the push quest ticket offer push |
| Concerts view, Timetable | A guest was asked for an area twice | No Concerts view for a guest |
| Timetable, My Artists | A home-area sheet asked on arrival with no word of what the home changes | The home-area prompt, on the Timetable's HOME column |
| First session | Three things were taught before the fan saw any value: the home-area sheet, a moment on the My Artists tab and one on the 🔥 dots | One moment, on the Tier view |
| My Artists | Right after following every artist is at Nearby, and the dots did not show the tier list, so the first image had one full row | The Tier view, where the fan arranges the rows they post |
| My Artists | A guest's hype snack offered 「Sign Up」 above the sign-up banner | No hype snack for a guest |
| Tickets | A guest saw 「読み込みに失敗しました」 | The invitation, with nothing read from the server |
| Concert cards | Venues outside Japan showed region codes | The country's name |
| Welcome, Discovery | Past concerts showed as upcoming | Only concerts from today on |
| Everywhere | The home area was called ホームエリア, 居住エリア and HOMEエリア | HOMEエリア everywhere |

Still open, to confirm with the events and session recordings:

- Turning push on after sign-up (scored 3): how many fans decline the browser
  prompt.
- Changing the Concerts view's area and period (scored 3): whether the
  filter's moment leads to a change.
- Finding the Tier view (scored 3): which way fans reach it
  (`my_artists.view.changed`).
- Sharing the live lineup images (scored 3): how many fans have a marked
  concert when they open the preview (`share.preview.opened`).
- The home-area prompt: how many people who are asked answer
  (`home_area.prompt.shown`, `home_area.chosen`).
