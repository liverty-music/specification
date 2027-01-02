# Concert Sheet

## Purpose

Shows a detail sheet for a selected concert with a hero image, venue and time information, and an accessible ticket-journey status control that lets a user track their ticket-acquisition progress independent of actual ticket sales.

## Requirements

### Requirement: Ticket Status selection contrast

The currently selected status SHALL be conveyed primarily through a solid fill versus outlined unselected states, rather than through background color intensity or opacity. The selected node SHALL remain clearly distinguishable from unselected nodes for every status value, including `LOST`.

#### Scenario: Selected LOST is clearly distinguishable

- **WHEN** the current status is `LOST`
- **THEN** the `LOST` node SHALL be solid-filled
- **AND** it SHALL be visually distinct from the unselected/outlined nodes

### Requirement: Ticket Status semantic color and non-color cues

Each status SHALL carry a meaning-based color and a non-color cue (icon plus text label) so the control is understandable without relying on color alone. `UNPAID` SHALL be the highest-attention color (amber/orange) to signal a required payment action, `PAID` SHALL use a success color (green), `LOST` SHALL use a failure color (red), and `TRACKING`/`APPLIED` SHALL use neutral/in-progress colors.

#### Scenario: UNPAID is emphasized as action-required

- **WHEN** the current status is `UNPAID`
- **THEN** the `UNPAID` node SHALL use the highest-attention (amber/orange) color
- **AND** it SHALL include a non-color action cue

#### Scenario: Meaning survives without color

- **WHEN** any status node is rendered
- **THEN** it SHALL include a text label and a non-color cue (icon) in addition to color

### Requirement: Ticket Journey UI is independent of ticket sales
The Ticket Journey status UI (concert-card badge and detail-sheet status control) SHALL be available to authenticated users independently of any ticket purchase, NFT minting, ZK proof generation, or ticket sales navigation features. Hiding or removing those sales-side features SHALL NOT affect the availability of the Ticket Journey UI.

#### Scenario: Journey UI visible when ticket sales nav is hidden

- **WHEN** the Tickets bottom-nav tab is hidden (ticket sales feature not yet service-ready)
- **THEN** the journey status badge SHALL still appear on event cards for users who have a journey status
- **AND** the journey selection control SHALL still appear in the concert sheet for authenticated users

#### Scenario: Journey UI does not depend on ticket purchase flow

- **WHEN** a user has not completed any ticket purchase or NFT minting
- **THEN** the user SHALL still be able to set and view their journey status (e.g. `tracking`, `applied`, `lost`, `unpaid`, `paid`) via the UI

### Requirement: Ticket Status saving failures and double taps

When saving or removing a journey status fails, the sheet SHALL keep showing the status the fan had before and SHALL show no error message. While a change is being saved, further status selections in the sheet SHALL be ignored.

#### Scenario: Saving fails

- **WHEN** a signed-in fan picks Paid for an event whose status is Unpaid and saving fails
- **THEN** the sheet still shows Unpaid and no error message appears

#### Scenario: Second tap while saving

- **WHEN** the fan picks Applied and, before it is saved, picks Lost
- **THEN** the second pick is ignored and the sheet shows Applied once the first change is saved

### Requirement: Leaving for the source and adding to a calendar are reported

When the fan opens the concert's source link or its add-to-calendar link from the concert sheet, the fan app SHALL send one usage analytics event naming which link, with the event and the artist.

#### Scenario: Source link
- **WHEN** the fan taps the source link of a concert in the detail sheet
- **THEN** one event is sent naming the source link, the event and the artist

### Requirement: Adding to the calendar starts tracking

When a signed-in fan with no journey for the event chooses add to calendar in the concert sheet, the app SHALL start tracking the event as an inference (TicketJourneyService.InferTracking) at once, and every screen SHALL show Tracking for the event once it is saved. A guest's calendar add, a fan who already has a journey for the event, and a save that fails SHALL start nothing and show no snack.

#### Scenario: Fan already has a journey

- **WHEN** a signed-in fan whose journey for the event is Applied chooses add to calendar
- **THEN** the journey stays Applied and no snack appears

#### Scenario: Guest

- **WHEN** a guest chooses add to calendar
- **THEN** the calendar opens, no journey is requested from the server and no snack appears

### Requirement: The calendar tracking snack offers undo

When add to calendar in the concert sheet starts tracking an event, the sheet SHALL show a snack that reads 「🔔 チケット販売の通知を受け取ります」 (EN "🔔 You will get ticket sale notifications."), with the action 「取り消す」 (EN "Undo"). The sheet SHALL show it when the fan comes back to the app after the calendar opened, or at once when the app stayed in view. The snack SHALL stay 10 seconds unless the fan presses the action. Pressing it SHALL remove the journey, and no screen SHALL show a status for the event.

#### Scenario: Calendar add from the sheet

- **WHEN** a signed-in fan with no journey for an event chooses add to calendar, the calendar opens, and the fan comes back to the app
- **THEN** the sheet shows 「🔔 チケット販売の通知を受け取り中 ✓」, the Timetable shows the 🔔 badge for the event, and the snack 「🔔 チケット販売の通知を受け取ります」 offers 「取り消す」

#### Scenario: Undo

- **WHEN** the fan presses 「取り消す」 on that snack
- **THEN** neither the sheet nor the Timetable shows a status for the event

### Requirement: A hype level raised by a journey change is shown with undo

When a signed-in fan's Applied, Unpaid or Paid in the concert sheet is saved and the app raised the fan's hype level for the concert's artist as a result, the sheet SHALL show a snack that says the new level in the place words and forms of the My Artists hype snack (「{{name}}の{{places}}の新着ライブをプッシュ通知します🔔」, or 「…をプッシュ通知で受け取ろう🔔」 when push is off for this browser), with the action 「取り消す」 (EN "Undo") in place of the push offer. When the level was not raised, no snack SHALL appear.

#### Scenario: Applied for a distant concert raises the level

- **WHEN** a signed-in fan whose browser receives push and whose hype for ヨルシカ is Nearby set by default saves Applied for ヨルシカ's concert in the away lane
- **THEN** the snack reads 「ヨルシカの全ての新着ライブをプッシュ通知します🔔」 with 「取り消す」 and the concert's card on the Timetable is highlighted

#### Scenario: Level not raised

- **WHEN** the fan's hype for the artist was set by the fan and the fan saves Applied
- **THEN** no snack appears

### Requirement: A raised hype level is highlighted and can be undone

When a signed-in fan's Applied, Unpaid or Paid in the concert sheet is saved and the app raised the fan's hype level for the concert's artist as a result, the Timetable SHALL highlight the artist's concerts the new level matches. The snack for the raised level SHALL stay 10 seconds unless the fan presses its 「取り消す」 action. Pressing it SHALL set the previous level as the fan's own choice; when that save fails, the raised level stays shown and a message says the change failed.

#### Scenario: Undo the raise

- **WHEN** the fan presses 「取り消す」 on that snack
- **THEN** ヨルシカ is at Nearby, set by the fan, and the away-lane card is no longer highlighted

### Requirement: Status controls are shown to signed-in fans only

The row of the other four statuses SHALL be rendered only when the user is authenticated, and only an authenticated user's press of the ticket sale notification button SHALL change a status. An unauthenticated (guest) user SHALL see the ticket sale notification button, which starts sign-up as "A guest's notification button starts sign-up" states, and the official site button when the concert has one, and no status row.

#### Scenario: Authenticated user sees the status controls

- **WHEN** an authenticated user opens the concert sheet
- **THEN** the ticket sale notification button and the row of 申込済み, 当選・未入金, 入金済み and 落選 SHALL be visible
- **AND** the user SHALL be able to select any of the five statuses with one tap, except Tracking while the status is Paid

#### Scenario: Unauthenticated user sees no status row

- **WHEN** an unauthenticated (guest) user opens the concert sheet
- **THEN** the row of the four statuses SHALL NOT be rendered
- **AND** no RPC call to `TicketJourneyService/SetStatus` SHALL be made

### Requirement: Ticket Status buttons accessibility

The ticket sale notification button and each status in the row SHALL be a button exposing whether it is selected (`aria-pressed`), with at most one of the five selected. Each status in the row SHALL have an accessible name made of its canonical label, and the notification button an accessible name made of its visible text; each SHALL have a tap target of at least 48px.

#### Scenario: Pressed state

- **WHEN** the fan's status for the event is Applied
- **THEN** the 申込済み button exposes `aria-pressed="true"`
- **AND** the four other buttons expose `aria-pressed="false"`

#### Scenario: Keyboard

- **WHEN** a keyboard user moves focus through the ticket section
- **THEN** each button the section shows (five, or four with Paid) is reached with Tab and activated with Enter or Space

### Requirement: The ticket section follows the venue and holds the official site button

The ticket section, which comes after the venue in the concert sheet, SHALL hold, in this order, the ticket sale notification button (not with Paid or on Welcome's demo), the row of the other four statuses for a signed-in fan, the push line when the status has one, and the button that opens the concert's official page (「公式サイトでチケットを見る」, EN "See tickets on the official site") when the concert has one. The sheet SHALL show no other button that opens the official page.

#### Scenario: Back from the official site

- **WHEN** the fan opens 「公式サイトでチケットを見る」, enters a lottery there and comes back to the app
- **THEN** the sheet still shows the ticket section, with 申込済み in the row above the official site button

### Requirement: The concert sheet shows its parts in a fixed order

The concert sheet SHALL show, in this order: the hero image when there is one, the event title as the sheet's heading and under it the artist (with the follow action beside the artist's name where the sheet offers one), the date and times with the add-to-calendar link, the venue with its map link, the out-of-range notice when it applies, and the ticket section.

#### Scenario: Order of the sheet

- **WHEN** a signed-in fan opens the detail sheet of a concert with a hero image
- **THEN** the sheet shows the hero image, the event title and the artist, the date with 「カレンダーに追加」, the venue with its map link, and then the ticket section ending with 「公式サイトでチケットを見る」

### Requirement: The ticket section leads with the ticket sale notification button

Unless the status is Paid or the sheet is Welcome's demo, the ticket section SHALL start with one full-width button for the Tracking status. With no status, or a status other than Tracking, it SHALL read 「🔔 チケット販売の通知を受け取る」 (EN "🔔 Get ticket sale notifications"), shown as the section's primary button when the fan has no status or the status is 落選 (Lost), and as a secondary button otherwise; with Lost it SHALL read 「🔔 次のチケット販売の通知を受け取る」 (EN "🔔 Get notified of the next ticket sale").

#### Scenario: After losing

- **WHEN** a fan's status is 落選
- **THEN** the primary button reads 「🔔 次のチケット販売の通知を受け取る」 and pressing it sets Tracking

### Requirement: The notification button while Tracking or Paid

With Tracking the ticket section's notification button SHALL read 「🔔 チケット販売の通知を受け取り中 ✓」 (EN "🔔 Getting ticket sale notifications ✓") in the selected style. With Paid the button SHALL NOT be shown.

#### Scenario: Ticket secured

- **WHEN** a fan's status is 入金済み
- **THEN** the notification button is not shown and 🎟️ 入金済み is selected

### Requirement: A signed-in fan's row of the other four statuses

Under the button, a signed-in fan SHALL see one row with the other four statuses as buttons, each with its canonical icon and label: 📝 申込済み › 💰 当選・未入金 › 🎟️ 入金済み, and 💔 落選 set apart from them; the row wraps on a narrow screen.

#### Scenario: Applied in one tap

- **WHEN** a fan whose status is Tracking presses 📝 申込済み
- **THEN** the status is Applied, 申込済み is selected, and the notification button reads 「🔔 チケット販売の通知を受け取る」 as a secondary button

### Requirement: One press sets or removes the fan's status

In the ticket section, pressing an unselected button SHALL set that status; pressing the selected button, including the notification button while it reads 「…受け取り中 ✓」, SHALL remove the fan's status for the event. Every status, and no status, SHALL be reachable with one tap from any status, except Tracking from Paid: with Paid the notification button is hidden, so the fan first clears Paid by pressing 入金済み.

#### Scenario: Start tracking

- **WHEN** a signed-in fan with no status for an event presses 「🔔 チケット販売の通知を受け取る」
- **THEN** the status is Tracking and the button reads 「🔔 チケット販売の通知を受け取り中 ✓」

#### Scenario: Stop tracking

- **WHEN** a fan whose status is Tracking presses 「🔔 チケット販売の通知を受け取り中 ✓」
- **THEN** the fan has no status for the event

#### Scenario: Clear a status

- **WHEN** a fan whose status is Applied presses the selected 📝 申込済み
- **THEN** the fan has no status for the event

### Requirement: The push line says what the current status brings

Under the status controls, the ticket section's line SHALL say what the current status brings, by the status and by whether push is on for this browser. The English locale SHALL show equivalent texts (「Notifications are off」 for Tracking with push off). Where the fan is not eligible for the push offer, the line carries 「設定」 instead, as the notification prompt surface states.

#### Scenario: The line for each status and push permission

- **WHEN** a signed-in fan opens the detail sheet of a concert
- **THEN** the line under the status controls is, by the fan's status and this browser's push, as this table says:

| status | push is on for this browser | push is off for this browser |
|---|---|---|
| none | (no line) | (no line) |
| Tracking | (no line) | 通知がオフだよ, with the push offer |
| Applied | 発表日がわかる抽選は、結果発表の日にプッシュ通知します🔔 | 発表日がわかる抽選は、結果発表の日のプッシュ通知を受け取ろう🔔, with the push offer |
| Unpaid | 期限までに入金を済ませましょう | 期限までに入金を済ませましょう |

#### Scenario: Tracking with push off

- **WHEN** a fan whose notification permission is undecided has Tracking for the event
- **THEN** the line reads 「通知がオフだよ」 with the push offer

#### Scenario: Applied

- **WHEN** a fan whose browser receives push has Applied for the event
- **THEN** the line reads 「発表日がわかる抽選は、結果発表の日にプッシュ通知します🔔」

### Requirement: The push line appears only when it adds to the notification button

Under the status controls the ticket section SHALL show a line only when it says something the notification button does not: the button already tells a fan who tracks a concert that they get its notifications, so no line repeats that. The line is shown for the statuses in the table of "The push line says what the current status brings" and for no other (no status, Tracking with push on, Paid and Lost show none; Unpaid shows its own line).

#### Scenario: No status shows no line

- **WHEN** a signed-in fan with no status for the event opens the sheet
- **THEN** the ticket section shows the notification button and no line under the status row

#### Scenario: Tracking with push on

- **WHEN** a fan whose browser receives push has Tracking for the event
- **THEN** the ticket section shows no line under the status row

### Requirement: A guest's notification button starts sign-up

Each press of the notification button by a guest SHALL open a dialog over the sheet that says notifications need an account: the heading 「おっと、まだアカウントを持っていないね？」 (EN "Looks like you don't have an account yet?"), the line 「通知に必要なアカウントは無料ですぐに作成できるよ！」 (EN "The account you need for notifications is free and quick to make!"), and two actions, 「あとで」 (EN "Later") and 「Sign Up」. 「Sign Up」 SHALL start sign-up.

#### Scenario: Guest presses the button

- **WHEN** a guest presses 「🔔 チケット販売の通知を受け取る」 on a concert's detail sheet
- **THEN** a dialog reads 「おっと、まだアカウントを持っていないね？」 and 「通知に必要なアカウントは無料ですぐに作成できるよ！」 with 「あとで」 and 「Sign Up」
- **AND** sign-up has not started

#### Scenario: Guest chooses Sign Up

- **WHEN** the guest presses 「Sign Up」 in that dialog
- **THEN** sign-up starts

### Requirement: Dismissing the guest's sign-up dialog leaves the sheet as it was

「あとで」, the Escape key and a tap on the backdrop SHALL close the guest's sign-up dialog and leave the sheet as it was, with no sign-up started.

#### Scenario: Guest chooses later

- **WHEN** the guest presses 「あとで」, presses Escape or taps the backdrop
- **THEN** the dialog closes, the concert's detail sheet is still open and no sign-up has started

### Requirement: A guest's ticket section has no push line

A guest SHALL see the ticket section with 「🔔 チケット販売の通知を受け取る」 as its primary button and the official site button when the concert has one, and no push line.

#### Scenario: No guest line in the ticket section

- **WHEN** a guest opens a concert's detail sheet
- **THEN** the ticket section shows no line about creating an account

### Requirement: Sign-up from the notification button returns and sets Tracking

After the account is resolved for a guest who started sign-up from the notification button, the app SHALL return to the same concert's detail sheet and set Tracking for the event as the fan's own choice; when that save fails, the sheet shows the button unpressed and no error message.

#### Scenario: Back after sign-up

- **WHEN** that guest completes sign-up
- **THEN** the same concert's detail sheet is open and reads 「🔔 チケット販売の通知を受け取り中 ✓」

### Requirement: The out-of-range notice widens what is pushed

When the fan follows the concert's artist and the fan's hype level for the artist does not match the concert, the sheet SHALL show a notice under the venue. It SHALL say what the current level pushes, with the place words of the My Artists hype snack set in a larger, highlighted style, and offer one button that sets the artist's hype level to the lowest level that matches the concert, as the fan's own choice.

#### Scenario: Notice and button by level and lane

- **WHEN** the out-of-range notice is shown for a concert
- **THEN** its notice and its button are, by the fan's current level and the concert's lane, as this table says:

| current level | notice | button, by the concert's lane |
|---|---|---|
| Home | 今は**東京**の新着ライブだけプッシュ通知対象です | near: 東京周辺の新着ライブも受け取る; away: 全ての新着ライブを受け取る |
| Nearby | 今は**東京周辺**の新着ライブだけプッシュ通知対象です | away: 全ての新着ライブを受け取る |
| Watch | 今は新着ライブをプッシュ通知していません | home: 東京の新着ライブを受け取る; near: 東京周辺の新着ライブを受け取る; away: 全ての新着ライブを受け取る |

#### Scenario: Nearby fan opens a distant concert

- **WHEN** a fan with home JP-13 and ヨルシカ at Nearby opens ヨルシカ's concert in Fukuoka
- **THEN** the notice reads 「今は**東京周辺**の新着ライブだけプッシュ通知対象です」 with 「全ての新着ライブを受け取る」

### Requirement: The out-of-range notice confirms the saved level

After the level set by the out-of-range notice's button is saved, the notice SHALL read 「**{{places}}**の新着ライブをプッシュ通知します🔔」 for the new level, or 「…をプッシュ通知で受け取ろう🔔」 with the push offer when push is off for this browser (with 「Sign Up」 for a guest), and no snack SHALL appear. When the save fails, the notice SHALL stay as it was and a message SHALL say the change failed.

#### Scenario: Widening

- **WHEN** the fan presses 「全ての新着ライブを受け取る」 and the browser receives push
- **THEN** ヨルシカ is at Away, set by the fan, the notice reads 「**全て**の新着ライブをプッシュ通知します🔔」, and the concert's card is highlighted

### Requirement: No out-of-range notice for a matched concert or an unfollowed artist

A concert that the fan's hype level for the artist matches, and a concert of an artist the fan does not follow, SHALL show no notice.

#### Scenario: Matched concert

- **WHEN** a fan with ヨルシカ at Away opens any ヨルシカ concert
- **THEN** no notice is shown

#### Scenario: Artist not followed

- **WHEN** a fan opens, from the Concerts view, a concert of an artist the fan does not follow
- **THEN** no notice is shown

### Requirement: The ticket sale notification button's guide moment

When the concert sheet opens for a concert the fan has no status for, and the fan has no journey for any event (a guest never has one), the sheet SHALL show a guide moment on the ticket sale notification button: the button glows and swings like a bell, and the line 「気になるライブは見逃しNG！」 (EN "Don't miss the concerts you care about!") is shown on the tutorial screen over the open sheet, with the button as its target (global/guide-moment). Pressing the button SHALL end the moment and count as using it.

#### Scenario: First concert a guest opens
- **WHEN** a guest opens a concert's detail sheet from the Timetable for the first time on this device
- **THEN** the screen is dimmed except the 🔔 button, which glows, and 「気になるライブは見逃しNG！」 is shown on the tutorial screen

#### Scenario: Concert already tracked
- **WHEN** a signed-in fan opens the sheet of a concert whose status is Tracking
- **THEN** no guide moment is shown in the sheet

#### Scenario: Fan who tracks other concerts
- **WHEN** a signed-in fan who has a journey for another event opens a concert with no status on a new device
- **THEN** no guide moment is shown in the sheet

### Requirement: The concert sheet on Welcome shows no guide moment

The concert sheet on Welcome SHALL show no guide moment.

#### Scenario: Concert sheet on Welcome
- **WHEN** a concert sheet opens on Welcome
- **THEN** no guide moment is shown in the sheet

### Requirement: The concert sheet shows the artist's hero above the artist header
The concert sheet SHALL display the artist's hero image as a hero section above the existing artist header when the artist has a hero, with an aspect ratio of 16:9 and the image covering the box. The hero image SHALL NOT be displayed when the artist has no hero, preserving the current layout. The hero image SHALL be requested from the artist's hero only, and never from the image catalog's own address.

#### Scenario: Artist has a hero
- **WHEN** the detail sheet opens for an event whose artist has a hero
- **THEN** the sheet SHALL display the hero image in a hero section above the artist header with `aspect-ratio: 16/9` and `object-fit: cover`

#### Scenario: Artist has no hero
- **WHEN** the detail sheet opens for an event whose artist has no hero, whether the artist has no background image or its hero is not made yet
- **THEN** the sheet SHALL render the existing layout without a hero section

#### Scenario: Hero image with gradient fade
- **WHEN** the hero image is displayed
- **THEN** the bottom edge of the hero section SHALL fade into the sheet background color via a gradient overlay to ensure visual continuity

#### Scenario: No request to the image catalog
- **WHEN** the detail sheet opens for any artist
- **THEN** no request for the artist's image goes to the image catalog's host

#### Scenario: Opened from the Concerts view

- **WHEN** the fan opens a discovered concert, of an artist with a hero, from the Concerts view
- **THEN** the sheet shows the hero

### Requirement: The concert sheet's hero is fetched at the width the screen needs
The hero SHALL offer every width of the artist's hero and SHALL state that it is shown at the full width of the screen, so that the browser fetches the narrowest width that is at least as wide as the hero in device pixels (the screen's width times its pixel density), or the widest width when none is.

#### Scenario: Phone at three times density
- **WHEN** the detail sheet opens on a screen 390 px wide at 3x density for an artist whose hero has widths 640, 960, 1280 and 1920 px
- **THEN** the hero fetches the 1280 px image and no other

#### Scenario: Phone at twice density
- **WHEN** the detail sheet opens on a screen 390 px wide at 2x density for the same hero
- **THEN** the hero fetches the 960 px image and no other

#### Scenario: Wide window at one times density
- **WHEN** the detail sheet opens in a window 1440 px wide at 1x density for the same hero
- **THEN** the hero fetches the 1920 px image and no other

#### Scenario: Hero with fewer images than the screen needs
- **WHEN** the detail sheet opens for an artist whose hero lists only one image, offered at 500 px, on a screen 390 px wide at 3x density
- **THEN** the hero fetches that image

### Requirement: The hero image arrives gently
The hero image SHALL arrive as UI Primitives "An image loaded from the network arrives once decoded" states: its box keeps the loaded size and shows the skeleton, the image fades in only after it is decoded, and when it cannot be loaded the hero is removed so the sheet reads as it does for an artist without a hero.

#### Scenario: Skeleton while the image loads
- **WHEN** the detail sheet opens and the hero image has not loaded yet
- **THEN** the hero's box has the same size it will have once the image is shown, and it shows the skeleton
- **AND** nothing below the hero moves when the image arrives

#### Scenario: Image fades in after decoding
- **WHEN** the hero image has loaded and been decoded
- **THEN** the image goes from transparent to opaque over the skeleton's place in 300 ms, through intermediate opacities and without overshoot, and the skeleton ends

#### Scenario: Image cannot be loaded
- **WHEN** the hero image cannot be loaded
- **THEN** the hero is removed and the sheet shows the layout it has for an artist without a hero
- **AND** no skeleton stays on screen

#### Scenario: Reduced motion
- **WHEN** the fan has asked the system for reduced motion and the detail sheet opens
- **THEN** the skeleton does not animate, and the image replaces it through a fade of 100 ms or less

### Requirement: The concert sheet links to the map and the calendar

The concert sheet SHALL link to a Google Maps search for the venue and offer to add the concert, to Google Calendar as a two-hour event from its start time, or from 19:00 when it has none.

#### Scenario: The map link

- **WHEN** the sheet shows a concert with a venue name
- **THEN** its map link searches Google Maps for that venue

#### Scenario: The calendar link without a start time

- **WHEN** the sheet shows a concert with no start time
- **THEN** the calendar event runs from 19:00 to 21:00 on the concert's date

#### Scenario: The calendar link

- **WHEN** the sheet shows a concert
- **THEN** its calendar link opens Google Calendar with the concert's date and start time

### Requirement: A fan follows the artist from a concert in the Concerts view

A signed-in fan who opens a concert from the Concerts view, of an artist they do not follow, SHALL get a 「Follow」 button at the right of the artist name, above the date and venue. The sheet opened from the Timetable has none.

#### Scenario: An artist not followed

- **WHEN** the fan opens such a concert from the Concerts view
- **THEN** 「Follow」 is beside the artist name

#### Scenario: Opened from the Timetable

- **WHEN** the fan opens a concert from the Timetable
- **THEN** the sheet has no Follow button

#### Scenario: An artist not yet resolved

- **WHEN** the concert has no resolved artist
- **THEN** there is no button and no error

#### Scenario: A guest

- **WHEN** a guest opens a concert
- **THEN** there is no Follow button and nothing is followed

#### Scenario: An artist already followed

- **WHEN** the fan already follows the artist
- **THEN** there is no Follow button

### Requirement: The Follow button in the concert sheet says whether the follow is saved

The button SHALL read 「Follow」 in both languages, be the header's only filled button, read 「Following」 as soon as it is tapped, and go back to 「Follow」 if the follow cannot be saved. A long artist name wraps and the button keeps its size.

#### Scenario: Following from the sheet

- **WHEN** the fan taps 「Follow」
- **THEN** the artist is followed and the button reads 「Following」

#### Scenario: A long artist name beside the button

- **WHEN** the name does not fit on one line on a 320 px screen
- **THEN** it wraps and the button keeps its size at the right

### Requirement: Following from the concert sheet at a limit

A fan who already follows as many artists as the plan allows SHALL get the follow-limit sheet instead of a follow. When the daily cap of 50 new follows refuses it, a snack says 「今日フォローできるのは50組までです。明日またお試しください。」 In both cases the button reads 「Follow」.

#### Scenario: Fan at the limit taps Follow

- **WHEN** a fan at the plan limit taps 「Follow」
- **THEN** the button still reads 「Follow」 and the follow-limit sheet opens

#### Scenario: Daily cap reached

- **WHEN** the server refuses the follow for the daily cap
- **THEN** the button reads 「Follow」 again and the daily-cap snack is shown

### Requirement: The official site button opens only web pages

A concert SHALL have an official site button only when the source page of its Series is an http or https address. Without the button, the rest of the ticket section SHALL stay as it is.

#### Scenario: Source page that is no web page

- **WHEN** a signed-in fan opens the sheet of a concert whose Series has a source page with another scheme
- **THEN** the ticket section shows the notification button and the row of statuses, and no official site button

#### Scenario: No source page

- **WHEN** the sheet opens for a concert whose Series has no source page
- **THEN** it has no official site button

#### Scenario: Web page

- **WHEN** the source page is `https://artist.example/live`
- **THEN** the button opens it
