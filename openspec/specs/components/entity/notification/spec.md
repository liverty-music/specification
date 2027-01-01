# Notification

## Purpose

A Notification is the durable record of one message sent to one fan, such as new concerts of a followed artist, a ticket-sale reminder or a ticket sale announcement. It records what the message is about, so its title, body and link can be rendered whenever the fan sees it, and whether the fan has read it. The message is rendered from the current state of the records it is about; it is not stored.

| attribute | meaning | constraint |
|-----------|---------|------------|
| id | the notification's identity, also carried inside the pushed message so the fan's response can be traced back to it | required; assigned when recorded |
| user_id | the fan it is for | required |
| type | what produced it | required; one of new_concerts, sales_reminder, ticket_sale_announcement, lottery_win, resale_win, lottery_loss, resale_entry_lapsed, resale_entry_lost, concert_cancelled, order_refunded |
| subject | the records the message is about: an artist and concerts, a TicketSale with a reminder stage and the fan's linked event, an Order, a LotteryEntry or a ResaleEntry, by type | required |
| create_time | when the notification was recorded | required |
| read_time | when the fan read it | optional; absent until read; an unread notification has none |

```mermaid
erDiagram
  User ||--o{ Notification : "receives"
```

## Requirements

### Requirement: The subject names exactly what the type is about

A Notification's subject SHALL name the records its type is about, and nothing else. A Notification whose subject lacks a record its type needs SHALL be invalid.

#### Scenario: Reminder without a stage
- **WHEN** a sales_reminder Notification names a TicketSale and a linked event but no stage
- **THEN** the Notification is invalid

#### Scenario: New concerts subject
- **WHEN** a new_concerts Notification names an artist and two concerts
- **THEN** the Notification is valid

#### Scenario: Subject of each type
- **WHEN** a Notification of a type is created
- **THEN** its subject names the records of that type as this table says:

| type | subject |
|---|---|
| new_concerts | the artist and the concerts matched for the fan |
| ticket_sale_announcement | the TicketSale and the fan's linked event |
| sales_reminder | the TicketSale, the reminder stage and the fan's linked event |
| lottery_win | the Order |
| resale_win | the Order |
| lottery_loss | the LotteryEntry |
| resale_entry_lapsed, resale_entry_lost | the ResaleEntry |
| concert_cancelled | the Order |
| order_refunded | the Order |

### Requirement: The message is rendered from the subject's records in the fan's language

A Notification's message SHALL be rendered from the current state of the records its subject names, in the fan's preferred language: Japanese for `ja`, and English for any other language.

#### Scenario: Language other than Japanese
- **WHEN** a Notification is rendered for a fan whose preferred language is `fr`
- **THEN** it is rendered in English

### Requirement: The body has a headline, a detail and a tour title

A Notification's message is a title and a body. The body SHALL have three parts that a screen can show on their own: the headline, which states what happened; the detail, which states the concert it is about, the reason, the charge or the refund, and is absent when the headline says everything; and the tour title. The tour title is the title of the Series of the subject's concert; for new_concerts, of the earliest matched concert.

#### Scenario: Nothing to add to the headline
- **WHEN** a new_concerts Notification is rendered
- **THEN** it has a headline and a tour title and no detail

### Requirement: The title is the artist's name alone

The title SHALL be the artist's name alone, so that a phone, which shows the title on one line, shows it whole. The artist is the subject's artist for new_concerts; for every other type it is the performer of the subject's concert that the fan follows at the highest hype level (Away, then Nearby, then Home, then Watch), the earliest in display order among equals, and the first performer in display order when the fan follows none.

#### Scenario: Co-headlined concert
- **WHEN** a concert_cancelled Notification is rendered for a concert of artists A and B, in that display order, and the fan follows A at Home and B at Away
- **THEN** the title is B

#### Scenario: Performers not followed
- **WHEN** a lottery_win Notification is rendered for a concert of artists A and B and the fan follows neither
- **THEN** the title is A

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
| resale_entry_lapsed | リセール申し込みが期限切れ。 | 【{date}】{venue} (カードの与信枠の有効期限切れ)。 | Your resale entry expired. | {venue}, {date}. The card authorization ran out. |
| resale_entry_lost, no ticket left | 公式リセールは落選となりました。 | 【{date}】{venue} | Your resale entry was not drawn. | {venue}, {date}. |
| resale_entry_lost, concert cancelled | 公演中止のためリセールは終了しました。 | 【{date}】{venue}公演への請求はありません。 | Concert cancelled, so the resale ended. | {venue}, {date}. You were not charged. |
| resale_entry_lost, card could not be charged or payment not completed before the show | リセール当選を取り消しました。 | 【{date}】{venue}公演の決済を完了できませんでした。請求はありません。 | Your resale win was cancelled: the payment could not be completed. | {venue}, {date}. You were not charged. |
| resale_entry_lost, listing cancelled | リセール当選を取り消しました。 | 【{date}】{venue}公演のチケットを販売できなくなりました。お支払い分はカードに返金します。 | Your resale win was cancelled: the ticket could no longer be sold. | {venue}, {date}. The amount charged is refunded to your card. |
| concert_cancelled | 公演中止になりました。 | 【{date}】{venue}公演のチケット代金はカードに返金します。 | Concert cancelled. | {venue}, {date}. Your tickets will be refunded to your card. |
| order_refunded | {amount}円をカードに返金しました。 | 【{date}】{venue}公演のチケット代金です。 | JPY {amount} refunded to your card. | Tickets for {venue}, {date}. |

### Requirement: Sale times are written in the fan's time zone

`{start}` and `{end}` SHALL be the TicketSale's start and end times in the fan's time zone, falling back to Asia/Tokyo, as month/day(weekday) hour:minute in Japanese (`10/22(木) 23:59`) and month day (weekday) hour:minute in English (`Oct 22 (Thu) 23:59`).

#### Scenario: Sale start in both languages
- **WHEN** an announcement is rendered for a TicketSale that starts on 10/22 at 23:59 in the fan's time zone
- **THEN** `{start}` reads `10/22(木) 23:59` in Japanese and `Oct 22 (Thu) 23:59` in English

### Requirement: A sale found already open is announced as open

An announcement SHALL take the "found open" row of the table in "Headline and detail of each case" when its TicketSale's start time is before its find time, which means the sale was already open when discovery found it; otherwise it takes the row of its method. The choice depends only on the stored sale, so the same Notification reads the same whenever it is rendered.

#### Scenario: Lottery found open

- **WHEN** a ticket_sale_announcement Notification is rendered for a `ja` fan about a discovered Lottery sale that opened on 12/18 12:00, was found on 12/18 21:00 and closes on 12/21(月) 23:59
- **THEN** the headline is チケット抽選受付中!! and the detail is 締切は12/21(月) 23:59

#### Scenario: Announcement read after the sale opened

- **WHEN** a ticket_sale_announcement Notification about a Lottery sale found on 12/10 that opens on 12/18 12:00 is rendered on 12/19
- **THEN** the headline is チケット抽選受付が12/18(金) 12:00スタート!!

### Requirement: An open resale invites the fan to apply again

While resale of the event is open, a resale_entry_lapsed detail SHALL end with 再度お申し込みください。 in Japanese and Please apply again. in English, and a resale_entry_lost detail for a card that could not be charged SHALL end with 別のカードで再度お申し込みいただけます。 in Japanese and You can apply again with another card. in English.

#### Scenario: Lapsed after resale closed
- **WHEN** a resale_entry_lapsed Notification is rendered after the event's resale deadline
- **THEN** its detail does not invite the fan to apply again

### Requirement: The link and the grouping tag follow the type

A Notification's link SHALL be: for lottery_win and resale_win, the Tickets screen; for resale_entry_lapsed and resale_entry_lost, the resale entry screen; for order_refunded, the Order. Its grouping tag SHALL be one per artist for new_concerts, one per TicketSale for ticket_sale_announcement, one per TicketSale and stage for sales_reminder, and one per type and subject otherwise, so a later message with the same tag replaces the earlier one on a device. Neither depends on the language.

#### Scenario: Two reminder stages
- **WHEN** a TicketSale's `APPLY_OPEN` and `APPLY_CLOSE_24H` reminders are rendered for one fan
- **THEN** their tags differ

#### Scenario: Same artist again
- **WHEN** two new_concerts Notifications are rendered for the same artist
- **THEN** their tags are the same

### Requirement: A link about a concert opens that concert

A Notification's link SHALL be: for new_concerts, ticket_sale_announcement, sales_reminder, lottery_loss and concert_cancelled, which are about a concert (the earliest matched concert for new_concerts, the fan's linked event or the event otherwise), `/concerts/<id>` when the concert's Series is first-party and `/timetable?concert=<id>` otherwise, because a discovered concert has no concert page.

#### Scenario: Ticket sale push for a discovered concert

- **WHEN** a ticket_sale_announcement or a sales_reminder Notification is rendered for a TicketSale whose linked event's Series is not first-party
- **THEN** its link is `/timetable?concert=<id>` of that event

#### Scenario: Ticket sale push for a first-party concert

- **WHEN** a ticket_sale_announcement or a sales_reminder Notification is rendered for a TicketSale whose linked event's Series is first-party
- **THEN** its link is `/concerts/<id>` of that event

### Requirement: The pushed body joins the parts of the message

The body of a pushed message, which a device shows as one text, SHALL read the headline, then the detail when there is one, then a line break and the tour title. The headline comes first, so that the start of the body, which is all a collapsed notification shows, tells the fan what happened. In Japanese the detail SHALL follow the headline directly after 。 and after one space otherwise; in English it SHALL follow after one space.

#### Scenario: A headline ending in !!
- **WHEN** a lottery_win message with the headline チケット当選!! and the detail 【11/20】ぴあアリーナMM of the tour 前世 2026 is pushed
- **THEN** the pushed body reads チケット当選!! 【11/20】ぴあアリーナMM, a line break and 前世 2026

#### Scenario: A headline ending in 。
- **WHEN** a lottery_loss message that was not drawn is pushed in Japanese
- **THEN** the detail follows the headline with no space
