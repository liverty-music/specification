## Context

See proposal.md. The approved prototype is in [prototype/](prototype/): `prototype.html` is the source of truth for look, motion, sound, vibration and Japanese copy (`app.js`: `QUESTS`, `ART`; `src.html`: CSS keyframes). The owner approved the motion and accepts no compromise on it, so port keyframes, durations and easings as written there.

Current code (frontend `9d781ae`):
- `timetable-grid` draws three `li.lane` per date; an empty lane draws 「—」 with no element in it. Dates are rendered in a window of 12 that only grows.
- The prompt card is the first `li` of the Timetable list and is also used by My Artists. `post-signup-dialog` is used only by the Timetable.
- `paper-sounds.ts` synthesizes `step`, `rip`, `toss`, `place`, `slide`; `IAudioEngine.playPaper` follows the mute setting; `haptic-service` has `pulse`.
- `celebration-overlay` with `confetti` is also the first-launch celebration.

## Goals / Non-Goals

**Goals:** the prototype's experience on the real Timetable; Timetable first paint and scrolling unchanged.

**Non-Goals:** a server-side record of Quest progress or shares; a membership card; tickets on any screen but the Timetable; changing the My Artists prompt card; the first-launch celebration and its push sheet.

## Decisions

### 会員証 stays as written
The owner keeps the prototype's sign-up copy (2027-01-01): 「会員証をつくろう！」 is intentional wording for creating an account. No membership card entity, number or screen is added.

### ポスター, not フライヤー
The same image is 「ポスター」 (`lineupShare.poster`) in the app, so the ticket uses it.

### Where Quest state is read from
| Quest | open / done read from |
|---|---|
| follow | length of `FollowService.List` (guest: device follows) |
| sign-up | authentication state |
| install | `PwaInstallService` (per device) |
| push | `NotificationPromptService.pushState()`; denied permission shows the blocked ticket, an unsupported browser or iOS tab shows none |
| journey | `TicketJourneyService.List`; candidates as the pick screen computes them |
| hype | new `FollowedArtist.hype_set_by` (guest: device `hypeSetBy`) |
| share-tier-list, share-lineup | `localStorage quest.shared`, written when the share action is pressed |

`hype_set_by` is added to `FollowedArtist` (the message `FollowService.List` returns). The existing frontend rule "a level other than the default counts as chosen" is replaced by it, which also fixes `fanHasSetHype` on My Artists. Alternative: keep that rule; rejected, it calls an app-raised level a fan's choice and misses a fan who picked the default on purpose.

Shares are recorded per device: a share happens on a device and no server record exists. On another device the two share tickets are offered again.

### State kept in the browser
`sessionStorage`: `quest.declined` (kinds), `quest.seats` (kind → date key, lane), `quest.opened` (kinds pressed). It survives the sign-up redirect in the same tab. A session is the life of the tab or installed app window.

### Placement
Seats are chosen before the rows are rendered, so a ticket's room is part of the first layout and nothing shifts later. Seats are chosen one after another among the empty lanes of the window's dates: the first at random in date index 0–1, each next one at random among the empty lanes 4 date indexes after the one before. When that date has no empty lane, the earliest date after them that has one is used, so the distance still holds. A replacement ticket takes the nearest other empty lane that keeps the distance, or the freed lane, which always does. A ticket moved because its lane got a concert keeps the same distance, or is not shown. A declined seat keeps its lane empty.

### Opened ticket and completion
The opened ticket is a `<dialog>`, so guide moments are already held back. Completion is evaluated when the Timetable attaches and when the Quest's state changes: done and in `quest.opened` → play; done otherwise → drop the ticket. The kind leaves `quest.opened` when its stamp starts, so it plays once, and when the fan declines it, so a declined ticket never comes back to be stamped.

### Sound and vibration after a reload
Browsers give neither before a press on the page. After the sign-up redirect the sign-up ticket is stamped silently; every in-app return keeps the audio context unlocked from the press on the ticket. Accepted; asking for a press first would change the approved motion.

### Performance
The ticket component and its drawings are imported lazily; Dela Gothic One is requested only when a ticket is to be shown, and the ticket waits for `document.fonts.load`. At most three tickets exist. Grain filters are data-URI tiles as in the prototype. `meet-timetable-render-budget` has no specs or tasks yet; this change adds no work to its render path beyond the lazy import.

### English copy
| Quest | hook | text | button | done |
|---|---|---|---|---|
| follow | Follow / your / artists! | Follow them and turn alerts on, and we'll tell you about new shows | Find artists | Now find a show to go to! |
| sign-up | Get your / member pass! | Make your member pass in no time with your email and a passkey! You can get push alerts too | Sign Up | Next, put it on your home screen |
| install | Put it on / your home screen | Open your timetable any time. Push alerts too! | Install | Next, try push alerts! |
| push | New shows / by push | We'll tell you when the artists you follow announce a show! | Turn on alerts | Now just wait for the news |
| journey | Which show / are you after? | See where each show's ticket stands, from applying to paying. | Pick a show | You won't miss it now! |
| hype | How far / would you go? | Choose, per artist, how far away a show can be and still reach you. | Set your hype | Go that distance. |
| share-tier-list | Share / your / tier list | Share your own travel tier list as one image. | See tier list | Look for other fans' tier lists too! |
| share-lineup | Your {year} / lineup? | Pick 3 shows you're going to and get a festival-style poster. | Make a poster | Pin it on your profile! |

Registration failed: 「通知を登録できなかったよ。設定からもう一度試してね。」 / "We couldn't turn alerts on. Try again from Settings." (new copy, not in the prototype).

Blocked push: "Alerts are / blocked" / "Allow notifications in your browser settings and we'll tell you about new shows right away." / "Try again". 「あとで」 is "Later". Snacks: "That's all. No more new tickets." and "Tickets you set aside come back when you reopen the app."

### Analytics (emitted by frontend)
| event | properties |
|---|---|
| `quest.ticket.shown` / `.opened` / `.declined` | `quest` |
| `quest.completed` | `quest` |

`quest` ∈ follow, sign_up, install, push, journey, hype, share_tier_list, share_lineup. `pwa.install.answered.placement`, `notification.permission.result` source and `auth.started.source` gain `quest_ticket`; `post_signup` and `timetable_prompt` and `prompt_card.*` `screen: timetable` are marked no longer sent. The consent service applies the opt-out.

### Release: preview, then approval
**Preview: yes.** A large change to the main screen whose motion, sound, vibration, legibility and frame rate can only be judged on a real device (Android). `fan-web` goes to `preview.liverty-music.app` first. `fan-api` releases directly: it only adds a response field.

**Approval before archive: needed** (UI change). The owner's approval on the preview counts.

The preview shares the production database. A preview of `fan-web` may already be held for another change (v1.219.x on 2026-12-31); releasing this one would ship it, so check for held pre-releases before cutting.

## Risks / Trade-offs

- [3D flips, blend modes and grain may drop frames on a mid-range Android] → measure on the preview with a performance trace and the owner's device; fix in the component, not by cutting motion.
- [The sign-up message names install, which may not be open] → it is the prototype's copy; keep it.
- [Another active change edits `route/settings` and `global/share-preview`] → no overlap with these deltas.
- [`post-signup-dialog` loses every requirement] → the change declares `retire_capabilities`, so the archive deletes its main spec.

## Migration Plan

`specification` (proto, catalogue) → Release → `backend` release → `frontend` preview → approval → promotion. Rollback: promote the previous `fan-web` release; the added field is ignored by it. Old keys `postSignup.shown` and Timetable entries of `promptCards.closed` are left unread.

## Findings during implementation

- `fan-api` `v1.214.0` (the first release with `hype_set_by` in `FollowService.List`) rolled out healthy on 2027-01-01 with no ERROR entry in `fan-api`. No `FollowService.List` call had arrived by the time of the check, and no automated check signs in on production, so the first signed-in call is still to be confirmed in the logs (task 3.13, on the preview API, which runs the same image).
- The small ticket is imported statically; only its drawings, fonts and the opened ticket's art are loaded lazily, so its room is part of the first layout. The tickets are placed in the same task as the date rows, from the concerts on screen. Only the push subscription is read later: until it answers, a browser with notifications allowed counts as registered, so a push ticket can appear late only on a browser that allows notifications but is not registered.
- `sessionStorage quest.shown` keeps `quest.ticket.shown` to once per session.
- The story "complete-a-quest" scenario "Guest changes a hype level from the ticket" expected a next ticket. A guest who follows 5 artists has only three Quests (sign-up, hype, share-tier-list), all already shown, so none is next. The scenario no longer says so.
- Recording the app beside the prototype at 412×915 showed that the keyframes, durations and easings matched, and found five other differences, all fixed: the completion message sat one line low, the small ticket faded when lifted and put back, the opened ticket rose from the tilted paper's box instead of the button's, the next ticket's sound played 0.8 s early, and the list did not scroll to the next ticket. That scroll jumps under reduced motion or with the app's animation setting off.
- A ticket's `opened` record is written at the press and taken back only when the ticket fails to open (its drawing is loaded on demand), so a Quest done while the ticket rises keeps its lane and is stamped.
- `QuestStore` is built at boot, so signing out after a reload still clears the session's record of tickets; the shares stay with the device.
- On the preview (2027-01-01) the owner found that a ticket faded in too late to be seen while scrolling, and that the second and third stood too far down. A ticket now enters 100 ms after 10 % of it is in view (was 650 ms after 55 %), and tickets are 4 dates apart (was 7 to 9), so two can be on one screen. The motion itself is unchanged.
- The owner approved the preview of `v1.221.1` on the Android device (2027-01-01) and it was promoted to production the same day. On `https://liverty-music.app` a guest saw the `sign-up`, `hype` and `share-tier-list` tickets 4 dates apart, and completing `hype` stamped and tore its ticket with no console error or failed request. `quest.ticket.shown`, `quest.ticket.opened` and `quest.completed` arrived in PostHog with `release_version` `v1.221.1`. The replacement ticket was not reached in production: a guest's remaining Quests were all on screen.
- A signed-in load of the preview logged `FollowService/List` with `status: ok` on `fan-api-candidate`.
- Scroll performance (task 3.13), production `v1.220.4` without tickets against preview `v1.221.0` with them: Chromium 412×915, 4× CPU, software rendering, the same guest, 7 alternating cold runs each, 6000 px of scroll. Medians: dropped frames 1 and 1, first paint of the date rows 1858 ms and 1910 ms (the ranges overlap), longest animation frame 126 ms and 153 ms. So scrolling past the tickets drops no more frames and the first paint is not measurably slower. `v1.221.1` (entrance timing, spacing) was not measured again.
- The longer longest frame is not explained. On local builds it stays with every Quest declined (medians of 4 to 5 runs: 267 ms before, 331 ms with tickets, 313 ms with none), so it comes from the build and not from tickets on the screen. The ranges of those runs overlap, and the question moved to liverty-music/frontend#1520.
- In production (`v1.221.1`) the owner saw the sign-up ticket below the hype ticket, and no ticket on the first screen. The seats were stored per Quest and kept for the session, and a new ticket was put after the ones already seated, so the order of the places was the order in which Quests had appeared. Now the session keeps the places, and the Quests fill them from the top in priority order each time the Timetable opens. The first place is always on the first date: the rows are laid out before anything can be measured, and only the first date is certain to be on the first screen. This replaces "the first at random in date index 0-1" and "only in empty lanes" above.
- `fan-web` `v1.223.1` (liverty-music/frontend#1518) went to production on 2027-01-01. A guest saw one whole sign-up ticket on the first screen at 360×640 and 412×915, then hype, then share-tier-list, with no error. The push registration fix and the animation-setting fix were checked only by tests that fail without them.
- On the first opening of a session, whether a browser that allows notifications is registered is known only once the backend answers. The push ticket can therefore come in below one of lower priority, until the Timetable opens again.
