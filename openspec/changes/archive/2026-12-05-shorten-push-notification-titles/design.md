## Context

`Notification.Message` in backend `internal/entity/notification_message.go` renders every push and every notification center item from one copy table, `notificationCopies`, keyed by language and copy key. Each row holds a `headline` and a `detail`; the title is `"[" + artist + "] " + headline`, and the body is the filled detail, a line break and the tour title. Two sentences (`resaleApplyAgain`, `resaleApplyAgainWithCard`) are appended to the detail while resale is open. No other code builds a push payload; the service worker shows `payload.title` and `payload.body` as sent, and the notification center shows the `title` and `body` that `NotificationUseCase.List` returns.

## Goals / Non-Goals

**Goals:**
- Title = artist name; body = the agreed text (specs/components/entity/notification), the tail when it applies, a line break, the tour title.
- The welcome page's mock push shows the same new_concerts text as a real one.

**Non-Goals:**
- Splitting the text into two lines to control what a collapsed notification shows. Android shows the start of the body either way; a line break would only move the concert to the hidden part.
- Changing the service worker's fallback (`Liverty Music` / `New notification`), which only shows when a payload cannot be parsed.

## Decisions

**One text per row instead of headline and detail.** `notificationCopy` becomes a single string per language and copy key. Keeping an empty headline field would leave a concept the message no longer has. The copy keys, `copyKey`, `detailTail`, `link` and `tag` stay as they are.

**The title is `headlineArtist` with nothing added.** A Concert always has at least one performer (components/entity/concert "A concert has at least one performer"), and new_concerts always names its artist, so the title is never empty and no fallback title is added. The function keeps its selection rule; only its name may change to match (for example `titleArtist`).

**`{start}` stays the only start-time placeholder.** The first-come reminder keeps the date and time because a reminder that falls between 22:00 and 08:00 is sent at 21:00 the evening before (stories/get-reminded-of-ticket-sale-milestones), and a time alone would not say which day. No `{start_time}` placeholder is added.

**Concert in 【{date}】{venue}.** The resale rows gain `{date}` and `{venue}`; `fill` already fills both from the concert `LoadedSubject` holds for every type, so no new read is needed.

**Welcome mock.** Only the Japanese `welcome.notification.mockText` in frontend `src/locales/ja/translation.json` changes, to 新着ライブが1件発表されたよ!!. The English mock text (`1 new concert found`) already matches the English copy. The welcome route spec describes the mock without its wording, so no spec changes there.

## Risks / Trade-offs

- [How many characters a collapsed notification shows depends on the device width and font size; the copy was tuned for about 15 to 19 full-width characters, an estimate not measured] → after the backend change is in production, the owner receives a lottery or resale result and a new_concerts push on their Android phone and checks that the outcome is readable in the collapsed notification.
- [Notification center items already recorded are rendered again with the new copy] → intended: the message is not stored, so the center shows the new format for old items as well.
- [A very long artist name is still cut in the title] → accepted; the outcome is in the body, which no longer depends on the title.

## Migration Plan

backend and frontend deploy independently; no proto, schema or data change. Rollback is a revert of the backend commit.
