## MODIFIED Requirements

### Requirement: The headline and the detail follow the case

A Notification's headline and detail SHALL be those of its case in the table of the scenario "Headline and detail of each case". `{n}` is the number of matched concerts; the English text reads "1 new concert found" for one. `{date}` is the concert's date as month/day in Japanese (`11/3`) and month day in English (`Nov 3`). `{venue}` is the concert's venue name. `{amount}` is the Order's refund amount.

#### Scenario: Lottery loss in Japanese
- **WHEN** a lottery_loss Notification is rendered for a `ja` fan whose entry for the 11/20 concert at ぴあアリーナMM of the tour 前世 2026 by ヨルシカ was not drawn
- **THEN** the title is ヨルシカ, the headline is 抽選は落選となりました。, the detail is 【11/20】ぴあアリーナMM and the tour title is 前世 2026

#### Scenario: Resale result names the concert
- **WHEN** a resale_entry_lost Notification with the lost reason "no ticket left" is rendered for a `ja` fan whose entry was for the 11/20 concert at ぴあアリーナMM
- **THEN** the headline is 公式リセールは落選となりました。 and the detail is 【11/20】ぴあアリーナMM

#### Scenario: Headline and detail of each case
- **WHEN** a Notification of one of these cases is rendered
- **THEN** its headline and detail are as this table says:

| case | ja headline | ja detail | en headline | en detail |
|---|---|---|---|---|
| new_concerts | 新着ライブが{n}件発表されたよ!! | - | {n} new concert(s) found | - |
| announcement, FirstCome | チケット先着販売が{start}スタート!! | - | First-come sale starts {start}! | - |
| announcement, Lottery | チケット抽選受付が{start}スタート!! | - | Ticket lottery opens {start}! | - |
| announcement, FirstCome, found open | チケット先着販売中!! | {end}まで | First-come sale is on! | Until {end}. |
| announcement, Lottery, found open | チケット抽選受付中!! | 締切は{end} | Ticket lottery is open! | Closes {end}. |
| reminder `APPLY_OPEN`, FirstCome | まもなくチケット先着!! | {start}から | First-come sale starts soon, at {start}! | - |
| reminder `APPLY_OPEN`, Lottery | チケット抽選受付スタート!! | 締切は{end} | Ticket lottery is open! | Closes {end}. |
| reminder `APPLY_CLOSE_24H` | まもなく抽選締切!! | {end}まで | Ticket lottery closes soon: {end} | - |
| lottery_win | チケット当選!! | 【{date}】{venue} | You won the ticket lottery! | {venue}, {date}. |
| resale_win | 公式リセールに当選!! | 【{date}】{venue} | You won the official resale! | {venue}, {date}. |
| lottery_loss, not drawn | 抽選は落選となりました。 | 【{date}】{venue} | Your lottery entry was not drawn. | {venue}, {date}. |
| lottery_loss, card could not be charged | 当選を取り消しました。 | 【{date}】{venue}公演のカード決済ができませんでした。 | Your win was cancelled: your card could not be charged. | {venue}, {date}. |
| lottery_loss, concert cancelled | 公演中止のため抽選を終了しました。 | 【{date}】{venue}公演への請求はありません。 | Concert cancelled, so your lottery entry ended. | {venue}, {date}. You were not charged. |
| lottery_loss, sale stopped | 販売停止のため抽選を終了しました。 | 【{date}】{venue}公演への請求はありません。 | Ticket sales stopped, so your lottery entry ended. | {venue}, {date}. You were not charged. |
| resale_entry_lapsed | リセール申し込みが期限切れ。 | 【{date}】{venue} (カードの与信枠の有効期限切れ)。 | Your resale entry expired. | {venue}, {date}. The card authorization ran out. |
| resale_entry_lost, no ticket left | 公式リセールは落選となりました。 | 【{date}】{venue} | Your resale entry was not drawn. | {venue}, {date}. |
| resale_entry_lost, concert cancelled | 公演中止のためリセールは終了しました。 | 【{date}】{venue}公演への請求はありません。 | Concert cancelled, so the resale ended. | {venue}, {date}. You were not charged. |
| resale_entry_lost, sale stopped | 販売停止のためリセールは終了しました。 | 【{date}】{venue}公演への請求はありません。 | Ticket sales stopped, so the resale ended. | {venue}, {date}. You were not charged. |
| resale_entry_lost, card could not be charged or payment not completed before the show | リセール当選を取り消しました。 | 【{date}】{venue}公演の決済を完了できませんでした。請求はありません。 | Your resale win was cancelled: the payment could not be completed. | {venue}, {date}. You were not charged. |
| resale_entry_lost, listing cancelled | リセール当選を取り消しました。 | 【{date}】{venue}公演のチケットを販売できなくなりました。お支払い分はカードに返金します。 | Your resale win was cancelled: the ticket could no longer be sold. | {venue}, {date}. The amount charged is refunded to your card. |
| concert_cancelled | 公演中止になりました。 | 【{date}】{venue}公演のチケット代金はカードに返金します。 | Concert cancelled. | {venue}, {date}. Your tickets will be refunded to your card. |
| order_refunded | {amount}円をカードに返金しました。 | 【{date}】{venue}公演のチケット代金です。 | JPY {amount} refunded to your card. | Tickets for {venue}, {date}. |
