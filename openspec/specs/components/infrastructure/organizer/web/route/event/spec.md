# components/infrastructure/organizer/web/route/event Specification

## Purpose
The organizer console page of one event (one date of a concert): its date, venue and publish state with the actions on it, a Sales tab for the event's TicketSales and its purchases per referral code, and a Reception (受付) tab for the Scanners venue staff use at the door.

## Requirements

### Requirement: The fan page of a published date

For a published date of a PUBLIC concert, the page SHALL show the address of the date's fan concert page (`/concerts/<event id>` on the fan app) with a copy action, so the member can share it. A draft or cancelled date, and any date of an UNLISTED concert, SHALL show no fan address, because fans cannot open it.

#### Scenario: Public date

- **WHEN** a member opens the published 3 November event of the PUBLIC concert XX Tour 2026
- **THEN** the page shows the fan page address of that event, and copying puts it on the clipboard

#### Scenario: Unlisted concert

- **WHEN** a member opens a published event of an UNLISTED concert
- **THEN** no fan page address is shown

### Requirement: The Sales tab explains a missing prerequisite

The Sales tab SHALL say why no sale can be started, and link to where to fix it, when the event is not published (link: the event's 公開する action), has no start time (link: the concert editor), or has no TicketStock (pointing to the section 席種と枚数 on the same tab).

#### Scenario: Draft event

- **WHEN** a member opens the Sales tab of a draft event
- **THEN** it says 販売を始めるには、公演を公開してください with a link to publish and a link to the guide's chapter 公演をつくって公開する, and no sale can be started

### Requirement: The Sales tab explains incomplete business details

The Sales tab SHALL say why no sale can be started when the Organizer's business details (legal name, representative name, business address, business phone number, contact email) are not complete (no link to a fix; it says they are entered by Liverty Music during vetting and how to contact Liverty Music).

#### Scenario: Business details incomplete

- **WHEN** the event is published and timed and the Organizer has no business address
- **THEN** the tab says the business details are entered by Liverty Music during vetting, links to the guide's chapter 事業者情報と受取口座, and no sale can be started

### Requirement: Each missing-prerequisite notice links to its chapter of the members' guide

Each notice on the Sales tab saying why no sale can be started SHALL also link to the members' guide, opened in a new tab, at the chapter that explains it: 公演をつくって公開する for an unpublished event or a missing start time, チケットを販売する for a missing TicketStock, and 事業者情報と受取口座 for incomplete business details.

#### Scenario: No start time

- **WHEN** the event is published and has no start time
- **THEN** the tab says the start time must be set first and links to the concert editor and to the guide's chapter 公演をつくって公開する

### Requirement: No sale is offered while a prerequisite is missing

While a prerequisite for starting a sale is missing, the Sales tab SHALL not offer to start a sale.

#### Scenario: No seat type stocked

- **WHEN** the event is published and timed and has no TicketStock
- **THEN** the tab says to add seat types and quantities in 席種と枚数 first, links to the guide's chapter チケットを販売する, and no sale can be started

### Requirement: The Sales tab lists the event's sales by state

The Sales tab SHALL list every TicketSale that names the event, in start order, each with its name, its method (抽選 lottery or 先着 first come), its window in the sale's time zone labelled with that zone's name, and its verification requirement. Each sale SHALL show its state.

#### Scenario: Sale in another zone

- **WHEN** a lottery sale in the time zone Asia/Seoul opens on 2027-02-01 12:00 and closes on 2027-02-10 23:59
- **THEN** the sale's window is shown as 2月1日(月) 12:00 〜 2月10日(水) 23:59 ソウル時間

### Requirement: The Sales tab says once that all sales share the seat types and limit

The Sales tab SHALL say once, above the list of the event's sales, that every sale sells the event's seat types in 席種と枚数 and that one account may hold up to the event's per-account limit across all sales, with that limit.

#### Scenario: Note above an event's two sales

- **WHEN** a member opens the Sales tab of an event with two sales and a per-account limit of 4
- **THEN** the tab says once, above the list, that every sale sells the event's seat types in 席種と枚数 and that one account may hold up to 4 tickets across all sales

### Requirement: Scheduled, closed and ended sales show their state

Each sale SHALL show its state:

- scheduled (受付開始前), before the start time: the time remaining until it opens, updated at least once a minute (for example あと 2日 3時間);
- closed and not drawn (抽選待ち), for a lottery after the end time before the draw;
- ended (販売終了), for a first-come sale after the end time.

#### Scenario: Scheduled lottery

- **WHEN** it is 2026-10-08 09:00 Japan time and a lottery sale in the time zone Asia/Tokyo opens on 2026-10-10 12:00
- **THEN** the sale shows 受付開始前 あと 2日 3時間 with its window 10月10日(土) 12:00 〜 10月17日(土) 23:59 日本時間

### Requirement: An open or drawn sale shows its state and, for a lottery, its counts

Each sale SHALL show its state:

- open (受付中), within the window: for a lottery, for each seat type, the number of entries, the number of requested tickets and the remaining tickets of its TicketStock, and when requested tickets exceed the remaining tickets, the ratio as a percentage;
- drawn (抽選済み), for a lottery: the number of winning entries, the number of tickets won and the number of losers (Lost entries).

The sold and held tickets of a first-come sale are shown per seat type in 席種と枚数.

#### Scenario: First-come sale on sale

- **WHEN** a first-come sale is open and S席 of 150 has 100 sold and 6 held
- **THEN** the sale shows 受付中, and 席種と枚数 shows S席 with 100 sold, 6 held and 150 tickets

#### Scenario: Open lottery, oversubscribed

- **WHEN** an open lottery has 412 entries requesting 1,380 S席 tickets and S席 has 1,200 tickets remaining
- **THEN** the sale shows for S席 412 entries, 1,380 requested tickets and 1,200 remaining, and says the requests are 115% of the remaining tickets

#### Scenario: Drawn lottery

- **WHEN** a drawn lottery has 318 winning entries for 1,198 tickets and 94 Lost entries
- **THEN** the sale shows 当選 318, 1,198 tickets won and 94 losers

### Requirement: The Sales tab offers the sales that can still be started

When the event has no sale the tab SHALL say so and offer 抽選で販売する (sell by lottery) and 先着で販売する (sell first come). When the event has sales, the tab SHALL still offer to start another lottery after them, and SHALL offer 先着で販売する only while the event has no first-come sale.

#### Scenario: No sale yet

- **WHEN** a published, timed event with a TicketStock, of an Organizer with complete business details, has no sale
- **THEN** the tab says この公演日の販売はまだありません and offers 抽選で販売する and 先着で販売する

#### Scenario: Presale drawn, general sale scheduled

- **WHEN** an event has a drawn ファンクラブ先行 and a 一般発売 that has not opened
- **THEN** both are listed, ファンクラブ先行 first, and another sale can still be started

### Requirement: Start a lottery from the Sales tab

抽選で販売する SHALL open the lottery sale editor for this event, and after the sale is created the console SHALL return to this Sales tab showing the new sale and confirm it in the snackbar.

#### Scenario: Lottery created

- **WHEN** a member presses 抽選で販売する, fills in ファンクラブ先行 and saves
- **THEN** the Sales tab opens with ファンクラブ先行 listed as 受付開始前 or 受付中 and the snackbar confirms it

### Requirement: Edit a sale from the Sales tab

Each first-come sale SHALL offer 編集, which opens the first-come sale editor for the event. Each lottery sale SHALL offer 編集 before its start time, which opens the lottery sale editor for that sale; from its start time on, 編集 SHALL be shown disabled with 受付開始後は変更できません.

#### Scenario: Edit a first-come sale

- **WHEN** a member presses 編集 on the 一般発売 first-come sale
- **THEN** the first-come sale editor opens for the event with that sale's name and window

#### Scenario: Edit a lottery before it opens

- **WHEN** a member presses 編集 on a lottery sale that opens tomorrow
- **THEN** the lottery sale editor opens with that sale's name and window

#### Scenario: Lottery already open

- **WHEN** a lottery sale's window has opened
- **THEN** its 編集 is disabled and says 受付開始後は変更できません

### Requirement: Change a sale's verification requirement

Until a sale opens, it SHALL offer a choice of its verification requirement — 本人確認なし (None), 本人確認済み (Verified-any) or マイナンバーカードで本人確認済み (JPKI-only) — saying that it cannot change once the sale opens. From its start time on, the sale SHALL show the requirement without the choice.

#### Scenario: Tighten while open

- **WHEN** a member opens the Sales tab while a sale is open
- **THEN** the sale shows its requirement and offers no choice

#### Scenario: Tighten before the opening

- **WHEN** a member changes a sale that opens tomorrow from 本人確認なし to マイナンバーカードで本人確認済み
- **THEN** the sale's requirement is JPKI-only and the snackbar confirms it

### Requirement: A change of the requirement is saved when chosen or the saved value returns

A change of a sale's verification requirement SHALL be saved when chosen; on failure the choice SHALL return to the saved value and the snackbar SHALL offer 再試行, except when the sale opened meanwhile: the snackbar SHALL then say so and the choice SHALL be gone.

#### Scenario: Change fails

- **WHEN** the change fails because the network is down
- **THEN** the choice shows 本人確認なし again and the snackbar offers 再試行

#### Scenario: Sale opens while the screen is shown

- **WHEN** a member changes the requirement a minute after the sale opened, on a screen loaded before
- **THEN** the requirement is unchanged, the snackbar says that the sale has opened, and the choice is gone

### Requirement: The Reception tab lists one Scanner per device

The Reception tab SHALL list the event's Scanners by number, labelled 受付1, 受付2 and so on, with their state: 未使用 (Unused), 使用中 (InUse) with the time it was first opened in the time zone of the event's Venue, labelled with that zone's name, or 取り消し済み (Revoked). The tab SHALL show that each link works only on the first device that opens it, and offer a link to the reception guide, opened in a new tab, to hand to venue staff with the links.

#### Scenario: Scanner opened abroad

- **WHEN** staff open 受付1 of an event at a Venue in London at 17:40 London time, and the member's device is set to Japan time
- **THEN** the tab shows 受付1 as 使用中 since 17:40 ロンドン時間

### Requirement: A member issues a Scanner with one action

The Reception tab SHALL let the member issue a Scanner with one action, without asking for a name, and show the new Scanner's link with actions to copy and share it; the new row SHALL enter the list with a short motion.

#### Scenario: Issue two scanners

- **WHEN** a member issues two Scanners for an event without Scanners
- **THEN** 受付1 and 受付2 are listed as 未使用, each with a link to copy

### Requirement: A Scanner's link is on the reception origin and hidden once InUse or Revoked

The link of a Scanner SHALL be on the reception origin, which is separate from the console origin, and carry the token in its fragment, so that the token never reaches a web server or its access logs. An InUse or Revoked Scanner SHALL no longer show its link.

#### Scenario: Scanner opened by staff

- **WHEN** staff open 受付1 of an event at a Venue in Tokyo at 14:10 Japan time
- **THEN** the tab shows 受付1 as 使用中 since 14:10 日本時間 and no longer shows its link

### Requirement: Revoke and reissue a Scanner

For a Scanner that is not Revoked the tab SHALL offer 取り消す (revoke) and 取り消して再発行 (revoke and reissue), which revokes the Scanner and issues a new one, showing its link. Both SHALL ask for confirmation first, saying the device using it stops working.

#### Scenario: Staff changed phones

- **WHEN** the member revokes and reissues 受付1 of an event with Scanners 1 and 2, and confirms
- **THEN** 受付1 is 取り消し済み and a new 未使用 受付3 is shown with its link

### Requirement: The Reception tab explains a missing prerequisite

The Reception tab SHALL say, and not offer to issue a Scanner, when the event is not published (link: the event's 公開する action) or has no start time (link: the concert editor). Each of these notices SHALL also link to the members' guide, opened in a new tab, at the chapter 公演をつくって公開する.

#### Scenario: Unpublished event

- **WHEN** the member opens the Reception tab of a draft event
- **THEN** the tab says the event must be published before links can be issued, with a link to the guide's chapter 公演をつくって公開する

#### Scenario: Event without a start time

- **WHEN** the member opens the Reception tab of a published event without a start time
- **THEN** the tab says the event needs a start time before links can be issued, with a link to the guide's chapter 公演をつくって公開する

### Requirement: The Sales tab shows purchases per referral code

When the event has at least one sale, the Sales tab SHALL show, below the sales, a section 紹介コード別の購入 (purchases per referral code) read with organizer TicketSaleService.ListByEvent. The section SHALL be read-only: codes are not registered, edited or removed in the console.

#### Scenario: Event without a sale
- **WHEN** the event has no sale
- **THEN** the section is not shown

### Requirement: Purchases are listed per referral code, direct purchases last

The section 紹介コード別の購入 SHALL have one row per referral code with the code as given, the number of Paid Orders (件), the number of tickets (枚) and the amount paid in yen 税込 (tax-inclusive), in the order returned (most Orders first), and one row 直接（コードなし） (direct, no code) for purchases without a code, shown last.

#### Scenario: Two codes and direct purchases
- **WHEN** an event's Paid Orders are 12 for 21 tickets and 136,500 yen with `member-a`, 5 for 8 tickets and 52,000 yen with `member-b`, and 40 for 71 tickets and 461,500 yen without a code
- **THEN** the section lists member-a 12件 21枚 136,500円, member-b 5件 8枚 52,000円, and last 直接（コードなし） 40件 71枚 461,500円

### Requirement: The referral code section says that only paid purchases are counted

The section 紹介コード別の購入 SHALL say that only paid purchases are counted, that refunded purchases are not counted, and that a lottery entry is counted once it won and was charged. When the event has no Paid Order, the section SHALL say まだ購入はありません (no purchases yet).

#### Scenario: Sale with no purchase yet
- **WHEN** the event has a sale and no Paid Order
- **THEN** the section says まだ購入はありません

### Requirement: The Sales tab sets the event's seat types and quantities

The section 席種と枚数 on the Sales tab SHALL offer 席種を追加 (add a seat type), which asks for one of the concert's seat types not yet stocked for the event and a quantity of at least 1, and creates the TicketStock with TicketStockService.Create after a confirmation saying that the quantity cannot be changed afterwards and that every sale of the event sells it. When the concert has no seat type, the section SHALL say to add seat types on the concert page and link to it.

#### Scenario: More tickets later

- **WHEN** S席 is SoldOut and the member wants to release 20 more tickets
- **THEN** the section offers no way to raise S席's quantity, and the member adds another seat type of the concert, such as 注釈付き指定席, with 20 tickets

#### Scenario: Concert without seat types

- **WHEN** the event's concert has no seat type
- **THEN** the section says to add seat types on the concert page and links to it

### Requirement: The Sales tab lists the event's TicketStocks with their counts and state

The Sales tab SHALL show a section 席種と枚数 (seat types and quantities) listing the event's TicketStocks, read with TicketStockService.ListByEvent, each with its seat type's name and price 税込 (tax-inclusive), its quantity, its sold count and its held count, and its state: 販売可 (Available), 残りは購入手続き中 (AllHeld) or 完売 (SoldOut). The section SHALL be shown whatever the event's prerequisites for selling.

#### Scenario: Two seat types stocked

- **WHEN** a member adds S席 with 300 tickets and A席 with 700 tickets to the 3 November event
- **THEN** the section lists S席 8,000円 300枚 and A席 6,000円 700枚, both 販売可 with nothing sold or held

### Requirement: Only a TicketStock with nothing sold or held can be deleted

A TicketStock whose sold and held counts are 0 SHALL offer 削除 (delete), which deletes it with TicketStockService.Delete after confirmation, and SHALL show the refusal when a live Order still names it; one with tickets sold or held SHALL offer no delete.

#### Scenario: Stock already ordered

- **WHEN** a fan has bought or holds tickets of S席 of the event
- **THEN** S席 offers no delete

### Requirement: The Reception tab shows the event's admission window

The Reception tab SHALL show the event's admission window (entity/scanner "Admission window"), which opens 3 hours before the start time whatever the open time is.

#### Scenario: Admission window of an event with an open time

- **WHEN** a member opens the tab of an event on 2026-11-20 with open time 18:00 and start time 19:00
- **THEN** the tab shows that reception runs from 16:00 on 11月20日 to 04:00 on 11月21日

### Requirement: The event's header and actions

The page SHALL show the event's date and start time at its Venue's local time, labelled with the Venue's time zone and, for a zone other than Asia/Tokyo, the Japan time (global/i18n "Dates and times in the zone they belong to"), its venue and its publish state as a labelled badge. An event of another Organizer, or one that does not exist, SHALL show that the event was not found with a link to its concert or to Concerts.

#### Scenario: Event abroad

- **WHEN** a member opens an event of XX Tour 2027 that starts on 2027-02-20 at 19:30 at a Venue in London
- **THEN** the header shows 2月20日(土) 19:30 ロンドン時間（日本時間 2月21日(日) 04:30） with the venue

### Requirement: The actions follow the event's state

The page SHALL offer 公開する (publish) for a draft event, which publishes this date only, as the page's main action, and, in a menu of further actions, 中止する (cancel) for an event that is not cancelled and 公演を編集 (edit the concert), which opens the concert editor. A cancelled event SHALL show that it is cancelled and offer no action.

#### Scenario: Draft event

- **WHEN** a member opens a draft event of XX Tour 2026 on 3 November at Zepp Haneda
- **THEN** the header shows 11月3日(火) 18:00 日本時間 · Zepp Haneda with the badge 下書き and offers 公開する, with 中止する and 公演を編集 in its menu

### Requirement: Publishing and cancelling the event are confirmed first

Publishing and cancelling SHALL ask for confirmation first, naming the effect: for a draft date, that 中止する removes it from the concert and, when fans already see it, that they keep seeing what they see now. The publish confirmation SHALL say that publishing this date alone notifies followers for this date, and point to the concert page to publish several dates with one notification. On success the page SHALL show the new state and confirm it in the snackbar.

#### Scenario: Publish confirmed

- **WHEN** the member presses 公開する and confirms in the dialog
- **THEN** the badge becomes 公開中 and the snackbar says the event was published

### Requirement: A refused publish shows the event's current state

When the publish is refused with FailedPrecondition, the snackbar SHALL say that the date cannot be published as it is and that the concert editor shows what is missing, SHALL offer no retry, and the page SHALL show the event's current state.

#### Scenario: Publish refused

- **WHEN** another member published the date a moment before and this member confirms the publish
- **THEN** the snackbar says that the date cannot be published as it is, no retry is offered, and the page shows 公開中

### Requirement: The event page has a Sales and a Reception tab

The page SHALL have two tabs, 販売 (Sales) and 受付 (Reception), each with its own address so a tab can be reopened or shared; the page opens on 販売.

#### Scenario: Reception tab address

- **WHEN** a member opens the Reception tab's address directly after signing in
- **THEN** the event page opens with 受付 selected
