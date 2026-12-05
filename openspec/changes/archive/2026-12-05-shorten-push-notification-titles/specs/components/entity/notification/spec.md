## MODIFIED Requirements

### Requirement: The message is rendered from the subject's records in the fan's language

A Notification's message SHALL be rendered from the current state of the records its subject names, in the fan's preferred language: Japanese for `ja`, and English for any other language. Its title SHALL be the artist's name alone, so that a phone, which shows the title on one line, shows it whole. Its body SHALL read `<text>`, then a line break, then the tour title. The text SHALL state what happened before anything else, so that the start of the body, which is all a collapsed notification shows, tells the fan the outcome; the concert it is about, the reason, the charge or the refund follow. The artist is the subject's artist for new_concerts; for every other type it is the performer of the subject's concert that the fan follows at the highest hype level (Away, then Nearby, then Home, then Watch), the earliest in display order among equals, and the first performer in display order when the fan follows none. The tour title is the title of the Series of the subject's concert; for new_concerts, of the earliest matched concert. The text SHALL be:

| case | ja text | en text |
|---|---|---|
| new_concerts | 新着ライブが{n}件発表されたよ!! | {n} new concert(s) found |
| announcement, FirstCome | チケット先着販売が{start}スタート!! | First-come sale starts {start}! |
| announcement, Lottery | チケット抽選受付が{start}スタート!! | Ticket lottery opens {start}! |
| reminder `APPLY_OPEN`, FirstCome | まもなくチケット先着!! {start}から | First-come sale starts soon, at {start}! |
| reminder `APPLY_OPEN`, Lottery | チケット抽選受付スタート!! 締切は{end} | Ticket lottery is open! Closes {end}. |
| reminder `APPLY_CLOSE_24H` | まもなく抽選締切!! {end}まで | Ticket lottery closes soon: {end} |
| lottery_win | チケット当選!! 【{date}】{venue} | You won the ticket lottery! {venue}, {date}. |
| resale_win | 公式リセールに当選!! 【{date}】{venue} | You won the official resale! {venue}, {date}. |
| lottery_loss, not drawn | 抽選は落選となりました。【{date}】{venue} | Your lottery entry was not drawn. {venue}, {date}. |
| lottery_loss, card could not be charged | 当選を取り消しました。【{date}】{venue}公演のカード決済ができませんでした。 | Your win was cancelled: your card could not be charged. {venue}, {date}. |
| lottery_loss, concert cancelled | 公演中止のため抽選を終了しました。【{date}】{venue}公演への請求はありません。 | Concert cancelled, so your lottery entry ended. {venue}, {date}. You were not charged. |
| resale_entry_lapsed | リセール申し込みが期限切れ。【{date}】{venue} (カードの与信枠の有効期限切れ)。 | Your resale entry expired. {venue}, {date}. The card authorization ran out. |
| resale_entry_lost, no ticket left | 公式リセールは落選となりました。【{date}】{venue} | Your resale entry was not drawn. {venue}, {date}. |
| resale_entry_lost, concert cancelled | 公演中止のためリセールは終了しました。【{date}】{venue}公演への請求はありません。 | Concert cancelled, so the resale ended. {venue}, {date}. You were not charged. |
| resale_entry_lost, card could not be charged or payment not completed before the show | リセール当選を取り消しました。【{date}】{venue}公演の決済を完了できませんでした。請求はありません。 | Your resale win was cancelled: the payment could not be completed. {venue}, {date}. You were not charged. |
| resale_entry_lost, listing cancelled | リセール当選を取り消しました。【{date}】{venue}公演のチケットを販売できなくなりました。お支払い分はカードに返金します。 | Your resale win was cancelled: the ticket could no longer be sold. {venue}, {date}. The amount charged is refunded to your card. |
| concert_cancelled | 公演中止になりました。【{date}】{venue}公演のチケット代金はカードに返金します。 | Concert cancelled. {venue}, {date}. Your tickets will be refunded to your card. |
| order_refunded | {amount}円をカードに返金しました。【{date}】{venue}公演のチケット代金です。 | JPY {amount} refunded to your card. Tickets for {venue}, {date}. |

`{n}` is the number of matched concerts; the English text reads "1 new concert found" for one. `{start}` and `{end}` are the TicketSale's start and end times in the fan's time zone, falling back to Asia/Tokyo, as month/day(weekday) hour:minute in Japanese (`10/22(木) 23:59`) and month day (weekday) hour:minute in English (`Oct 22 (Thu) 23:59`). `{date}` is the concert's date as month/day in Japanese (`11/3`) and month day in English (`Nov 3`). `{venue}` is the concert's venue name. `{amount}` is the Order's refund amount. While resale of the event is open, a resale_entry_lapsed text SHALL end with 再度お申し込みください。 in Japanese and Please apply again. in English, and a resale_entry_lost text for a card that could not be charged SHALL end with 別のカードで再度お申し込みいただけます。 in Japanese and You can apply again with another card. in English.

#### Scenario: Lottery loss in Japanese
- **WHEN** a lottery_loss Notification is rendered for a `ja` fan whose entry for the 11/20 concert at ぴあアリーナMM of the tour 前世 2026 by ヨルシカ was not drawn
- **THEN** the title is ヨルシカ and the body is 抽選は落選となりました。【11/20】ぴあアリーナMM followed by a line break and 前世 2026

#### Scenario: Resale result names the concert
- **WHEN** a resale_entry_lost Notification with the lost reason "no ticket left" is rendered for a `ja` fan whose entry was for the 11/20 concert at ぴあアリーナMM
- **THEN** the body starts with 公式リセールは落選となりました。【11/20】ぴあアリーナMM

#### Scenario: Co-headlined concert
- **WHEN** a concert_cancelled Notification is rendered for a concert of artists A and B, in that display order, and the fan follows A at Home and B at Away
- **THEN** the title is B

#### Scenario: Performers not followed
- **WHEN** a lottery_win Notification is rendered for a concert of artists A and B and the fan follows neither
- **THEN** the title is A

#### Scenario: Language other than Japanese
- **WHEN** a Notification is rendered for a fan whose preferred language is `fr`
- **THEN** it is rendered in English

#### Scenario: Lapsed after resale closed
- **WHEN** a resale_entry_lapsed Notification is rendered after the event's resale deadline
- **THEN** its text does not invite the fan to apply again
