## Why

A push notification's title reads `[<artist>] <headline>`, such as [Mrs. GREEN APPLE] 公式リセールに当選しました. On a phone the title is one line, so a long artist name or headline is cut off, and the fan cannot tell from the collapsed notification what happened. The body also repeats the headline in many cases (新着ライブ発表!! followed by 新しいライブが3件見つかりました), and the resale messages do not say which concert they are about.

## What Changes

- The title of every Notification's message is the artist's name alone. The notification center shows the same title, because it renders the same message.
- The headline and the detail merge into one text that states what happened first, then the concert as 【{date}】{venue}, then the reason, the charge or the refund. A collapsed notification on a phone, which shows the title and the start of the body, tells the fan the outcome.
- Every Japanese and English copy row is rewritten. The four resale rows now name the concert, and the resale entry that ends because the concert was cancelled now states that nothing is charged.
- The first-come reminder reads まもなくチケット先着!! {start}から, keeping the date and time, because a reminder that falls in the night arrives at 21:00 the evening before.
- The welcome page's mock push (`welcome.notification.mockText`) uses the new new_concerts copy, so the demo matches the real message.

## Capabilities

### New Capabilities

(none)

### Modified Capabilities

- `components/entity/notification`: "The message is rendered from the subject's records in the fan's language" changes the title to the artist alone and replaces the copy table.
- `components/usecase/notification/notify-new-concerts`: the Japanese scenario of "The message names the artist, counts the concerts in the fan's language and links to the earliest" follows the new title and copy.
- `components/usecase/ticket-sale/announce-discovered-sale`: the scenarios of "The announcement names the sale and the tour" follow the new title and copy.
- `components/usecase/ticket-sale/scan-due-reminders`: the Japanese scenario of "A reminder's message names the sale and the tour" follows the new title and copy.
- `stories/get-notified-of-new-concerts`, `stories/review-received-notifications`, `stories/hear-about-a-new-ticket-sale`, `stories/get-reminded-of-ticket-sale-milestones`: scenarios that name a push by its old title, or describe the artist name in brackets, name it by its new title and text.

The usecases only request a Notification of a type and subject; what they request is unchanged, so no other entity behavior changes.

## Impact

- backend: `Notification.Message` and its copy table in `internal/entity/notification_message.go`, and the tests that assert titles and bodies.
- frontend: the Japanese `welcome.notification.mockText` string. The service worker and the notification center display the title and body the server sends and do not change.
- proto: no change. The message already carries a title and a body.
