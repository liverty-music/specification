# components/infrastructure/fan/web/global/quest-ticket Specification

## Purpose

The quest ticket is a paper drink-ticket-shaped card that offers one Quest among the concert cards of the Timetable, so that the invitation blends into the app instead of reading as a task list. Opening it shows what the fan gains; doing it stamps and tears the ticket.

## Requirements

### Requirement: Which tickets the Timetable shows
The Timetable SHALL show the Quests that are open, not done and not declined, highest priority first, at most three tickets at once. A ticket SHALL take a lane that holds no concert card, in place of the lane's dash, except as "The first view holds a ticket" states.

#### Scenario: Three of five
- **WHEN** five Quests are open and not done
- **THEN** the three of highest priority are shown

#### Scenario: A lane with a concert
- **WHEN** a lane of the fifth date holds a concert card
- **THEN** no ticket is shown in that lane

### Requirement: The first view holds a ticket
While there is a ticket to show, the first SHALL stand at the top of a lane of the Timetable's first date, so that it is on the screen when the Timetable opens, before any scroll. It SHALL take an empty lane, at random when there are several. When every lane of that date holds a concert, it SHALL stand above the concerts of the lane that holds the fewest, and no concert SHALL be hidden.

#### Scenario: The Timetable opens
- **WHEN** a fan with an open Quest opens the Timetable on a 360×640 screen
- **THEN** one whole ticket is on the screen without scrolling

#### Scenario: Every lane of the first date holds a concert
- **WHEN** the first date has two HOME concerts, one NEAR concert and two AWAY concerts
- **THEN** the first ticket stands above the NEAR concert, and all five concerts are shown

### Requirement: Further tickets stand apart
Each further ticket SHALL be placed in the earliest date at least 4 dates after the one before that has an empty lane, at random among its empty lanes. One that finds no lane SHALL not be shown. A place SHALL keep its date and lane until the session ends, and SHALL change only when its lane is given a concert, its date is gone, its ticket was declined, or it no longer meets the distance or the first view.

#### Scenario: Spread down the list
- **WHEN** the Timetable shows three tickets and every date has an empty lane
- **THEN** the second is 4 dates after the first and the third 4 dates after the second

#### Scenario: Same place after leaving
- **WHEN** the fan goes to My Artists and back, with the same Quests open
- **THEN** each ticket is in the same date and lane

#### Scenario: Few dates
- **WHEN** the Timetable has fewer than 5 dates
- **THEN** one ticket is shown, in the first date

### Requirement: Tickets stand in priority order
Each time the Timetable opens, its tickets SHALL stand from top to bottom in the priority order of their Quests, whatever places they had before. While the Timetable stays open, a ticket SHALL NOT change places with another.

#### Scenario: Sign-up stands above hype
- **WHEN** a guest opens the Timetable with sign-up, hype and share-tier-list open
- **THEN** the sign-up ticket is first, hype second and share-tier-list third

#### Scenario: A Quest of higher priority opens later
- **WHEN** the hype and share-tier-list tickets were shown, install becomes open, and the fan opens the Timetable again in the same session
- **THEN** install is first, hype second and share-tier-list third

#### Scenario: After a completed Quest
- **WHEN** the follow ticket was torn, share-tier-list took its place above sign-up and hype, and the fan leaves the Timetable and returns
- **THEN** sign-up is first, hype second and share-tier-list third

### Requirement: An empty Timetable shows the tickets in one row
When the Timetable has no concert to show, up to three quest tickets SHALL stand in one row of the three lanes under the empty-state text and its links.

#### Scenario: Signed-in fan with no concerts
- **WHEN** a signed-in fan's Timetable has no concert and install, push and hype are open
- **THEN** the three tickets stand side by side under the empty-state text

### Requirement: When tickets are shown
Tickets SHALL be shown only to a signed-in fan or a guest who completed onboarding, on a loaded Timetable with no filter applied. They SHALL NOT appear over the loading placeholders or an error, and SHALL hold their entrance while the home-area prompt, a celebration, a sheet or a dialog is open.

#### Scenario: Home area asked first
- **WHEN** the home-area prompt is open on the Timetable
- **THEN** no ticket enters until it has closed

#### Scenario: Filtered
- **WHEN** the fan filters the Timetable by artist
- **THEN** no ticket is shown

#### Scenario: Guest during onboarding
- **WHEN** a guest who has not completed onboarding views the Timetable
- **THEN** no ticket is shown

### Requirement: What the small ticket shows
A small ticket SHALL show the Quest's drawing, its hook set to the ticket's full width, a perforation and a stub with its number. It SHALL be a button named 「チケット: {hook}」 / "Ticket: {hook}".

#### Scenario: push ticket
- **WHEN** the push ticket is shown in Japanese
- **THEN** it reads 「新着ライブは」「プッシュ通知で」 and is named 「チケット: 新着ライブは プッシュ通知で」

### Requirement: A ticket flutters in
A ticket that comes into view for the first time in a visit SHALL start, as soon as its edge shows, to flutter down into its lane from back to front within 1.4 s, so that a fan who is scrolling sees it arrive, and a band of light SHALL cross it once. Its foil seal SHALL shift as the list scrolls.

#### Scenario: Scrolling to a ticket
- **WHEN** a date with a ticket scrolls into view
- **THEN** the ticket starts to flutter in while only its edge is in view

### Requirement: Opening a ticket
Pressing a ticket SHALL lift it out of its lane, flip it and open it large in the middle of the screen over a dimmed Timetable, within 0.9 s. The open ticket SHALL show the drawing, hook, text, action button, 「あとで」 and stub, and SHALL tilt and shift its foil under the fan's finger.

#### Scenario: Pressing a ticket
- **WHEN** the fan presses the journey ticket
- **THEN** the ticket flips open showing 「狙うのはどのライブ？」, 「ライブを選ぶ」 and 「あとで」

#### Scenario: Closing without deciding
- **WHEN** the fan presses outside the open ticket or presses Escape
- **THEN** the ticket returns to its lane and is still offered

### Requirement: あとで declines a ticket for the session
「あとで」 SHALL toss the ticket off the screen and SHALL NOT show that Quest again until the next session. Its lane SHALL stay empty for the rest of the session. The next session SHALL offer every declined Quest again.

#### Scenario: Declined
- **WHEN** the fan presses 「あとで」 on the hype ticket and returns to the Timetable
- **THEN** the hype ticket is not shown and no other ticket takes its lane

#### Scenario: Next session
- **WHEN** the fan closes the app and opens it again
- **THEN** the hype ticket is offered again

### Requirement: Each ticket's action
The action button SHALL do the Quest's action: follow opens Discovery; sign-up starts sign-up; install installs as home-screen-install "Installing by platform" describes; push asks the browser's permission; journey opens the ticket-tearing pick screen; hype and share-tier-list open the Tier view; share-lineup starts sharing the upcoming concerts.

#### Scenario: follow
- **WHEN** the fan presses 「アーティストを探す」
- **THEN** Discovery opens

#### Scenario: push
- **WHEN** the fan presses 「通知をオンにする」
- **THEN** the browser's permission prompt opens at once

#### Scenario: install on iPhone
- **WHEN** a fan in iOS Safari presses 「Install」
- **THEN** the 開演準備 guide opens

#### Scenario: share-lineup with two concerts in the lineup
- **WHEN** the fan presses 「ポスターを作る」 with fewer than 3 concerts in the lineup and concerts left to pick
- **THEN** the ticket-tearing pick screen opens

### Requirement: The push ticket says when notifications are blocked
While the browser blocks notifications, the open push ticket SHALL read 「通知はブロック中」, 「ブラウザの設定で通知を許可すると、新しいライブをすぐ知らせるよ。」 with the button 「もう一度試す」. Pressing it SHALL read the permission again, and register this browser when it is now allowed.

#### Scenario: Blocked at the browser prompt
- **WHEN** the fan presses 「通知をオンにする」 and blocks
- **THEN** the open ticket shows 「通知はブロック中」 and 「もう一度試す」

### Requirement: The push ticket says when registration fails
When the browser allows notifications and registering it for push fails, the open push ticket SHALL say 「通知を登録できなかったよ。設定からもう一度試してね。」 with the button 「もう一度試す」, and the push Quest SHALL stay open.

#### Scenario: Allowed but not registered
- **WHEN** the fan allows notifications from the push ticket and registration fails
- **THEN** the ticket shows 「通知を登録できなかったよ。設定からもう一度試してね。」 and no stamp plays

### Requirement: A done Quest is stamped and torn
When a Quest whose ticket the fan opened in this session, and did not decline, is done while or before the Timetable is next on screen, that ticket SHALL open once and, without a further press, be stamped, give way at the perforation, tear off with paper bits, show the Quest's message, and drop its stub. The fan can press to skip the pause.

#### Scenario: Followed the fifth artist
- **WHEN** the fan presses 「アーティストを探す」, follows a fifth artist and comes back to the Timetable
- **THEN** the follow ticket is stamped and torn and 「次は行きたいライブを探してみよう！」 is shown

#### Scenario: Back without doing it
- **WHEN** the fan comes back from Discovery still following 4 artists
- **THEN** no stamp is shown and the follow ticket is in its lane

#### Scenario: Plays once
- **WHEN** the follow ticket has been torn and the fan leaves and comes back to the Timetable
- **THEN** no stamp plays again

#### Scenario: Declined, then done elsewhere
- **WHEN** the fan presses 「あとで」 on the hype ticket, changes a hype level on My Artists and returns
- **THEN** no ticket is stamped and the hype ticket does not come back

#### Scenario: Back from sign-up
- **WHEN** the fan pressed 「Sign Up」 on the ticket and completes sign-up
- **THEN** the sign-up ticket is stamped and torn on the Timetable

### Requirement: A Quest done elsewhere leaves quietly
A Quest done without the fan having opened its ticket in this session SHALL simply not be shown, with no stamp.

#### Scenario: Installed from Settings
- **WHEN** the fan installs the app from Settings without having opened the install ticket
- **THEN** the Timetable shows no install ticket and plays no stamp

### Requirement: The next ticket takes the freed place
After the stamp and tear, the next open Quest in priority order, neither shown nor declined, SHALL flutter into the empty lane nearest the freed one, other than it, that is at least 4 dates from every other ticket, or else into the freed lane. After the first ticket it SHALL stay on the first date. When no Quest is left, a snack SHALL say 「これで全部です。新しいチケットはもう出ません。」, or, if some were declined, 「「あとで」にしたチケットは、開き直すと戻ります。」

#### Scenario: Next in line
- **WHEN** the follow ticket is torn and journey is next in priority
- **THEN** the journey ticket flutters in, at least 4 dates from every other ticket

### Requirement: Paper sounds and vibration
Opening, declining, stamping, tearing and a new ticket's entrance SHALL each play a paper sound unless sound is muted in the app. Each but the entrance SHALL also vibrate on devices that can, muted or not. Sound and vibration SHALL be given only where the browser allows them; after a reload with no press on the page since, the motion plays without them.

#### Scenario: Stamp and tear
- **WHEN** a ticket is completed after the fan came back inside the app, with sound not muted
- **THEN** the stamp, the perforation and the tear are each heard

#### Scenario: Muted
- **WHEN** the app's sound is muted
- **THEN** no sound plays and the motion runs

### Requirement: Reduced motion jumps to the end states
Under reduced motion, or with the app's animation setting off, tickets SHALL appear in place, open and close without movement, and complete by showing the stamp and message without tearing motion, tilt or paper bits.

#### Scenario: Reduced motion
- **WHEN** `prefers-reduced-motion: reduce` is active and the fan completes a Quest
- **THEN** the stamp and message are shown with no flying paper

### Requirement: Tickets work with a keyboard and a screen reader
The open ticket SHALL be a modal dialog named by its hook, with focus on its action button. Closing it SHALL return focus to the ticket or, when the ticket is gone, to the next ticket or the list. The completion message SHALL be announced. Drawings and ornaments SHALL be hidden from assistive technology.

#### Scenario: Escape
- **WHEN** a keyboard user opens a ticket and presses Escape
- **THEN** focus returns to that ticket

### Requirement: Tickets cost the Timetable nothing to show first
The date rows SHALL appear without waiting for any ticket's drawing or font. A ticket SHALL enter only once its font is ready, and showing one SHALL NOT move rows already on screen.

#### Scenario: Slow font
- **WHEN** the ticket font has not arrived
- **THEN** the dates and concerts are shown, and the ticket's room is already kept in its lane

### Requirement: Ticket texts
The hook, text and button of each ticket, and the message after it is done, SHALL come from the app's translations in Japanese and English. The Japanese texts SHALL be those of the scenario "Texts of each ticket". A year in a text or drawing is the current year, or the next year in December.

#### Scenario: Texts of each ticket
- **WHEN** a ticket is shown in Japanese
- **THEN** its texts are as this table says:

| Quest | hook | text | button | message when done |
|---|---|---|---|---|
| follow | 好きな／アーティストを／フォローしよう！ | フォローして通知をオンにすると、新着ライブをお知らせするよ | アーティストを探す | 次は行きたいライブを探してみよう！ |
| sign-up | 会員証を／つくろう！ | メールアドレスと Passkey で、あなたの会員証を簡単作成！プッシュ通知も受け取れるよ | Sign Up | 次はホーム画面にインストールしよう |
| install | ホーム画面に／置いてみよう | これでタイムテーブルをいつでも開けるよ。プッシュ通知も受け取れる！ | Install | 次はプッシュ通知を試してみよう！ |
| push | 新着ライブは／プッシュ通知で | フォロー中のアーティストの新着ライブをお知らせするよ！ | 通知をオンにする | あとは新着ライブを待つだけ |
| journey | 狙うのは／どのライブ？ | ライブごとのチケット状況が、申込みから入金までひと目でわかるよ。 | ライブを選ぶ | これで見逃さない！ |
| hype | どこまで／会いに行く？ | アーティストごとに、通知が届くライブの範囲を決められるよ。 | Hype を決める | その距離、会いに行こう。 |
| share-tier-list | あなたの／Tier表を／シェアしよう | あなただけの遠征 Tier 表を、1枚の画像でシェアできるよ。 | Tier 表を見る | SNSで他のユーザーのTier表も探してみよう！ |
| share-lineup | {year}年の／参戦予定は？ | 行くライブを3つ選ぶと、フェス風のポスターになるよ。 | ポスターを作る | SNSの固定ポストに設定するのもオススメ！ |

#### Scenario: December
- **WHEN** the share-lineup ticket is shown on 2026-12-31
- **THEN** its hook reads 「2027年の参戦予定は？」

### Requirement: Quest tickets are reported
The fan app SHALL send one usage analytics event the first time a ticket is shown in a session, one each time it is opened, one when it is declined, and one when the ticket of a done Quest the fan opened is stamped, each naming the Quest's kind. The events SHALL obey the analytics opt-out.

#### Scenario: Declined ticket
- **WHEN** a fan sees the install ticket, opens it and presses 「あとで」
- **THEN** shown, opened and declined events are sent, each naming install

#### Scenario: Analytics off
- **WHEN** the fan turned analytics off
- **THEN** no ticket event is sent
