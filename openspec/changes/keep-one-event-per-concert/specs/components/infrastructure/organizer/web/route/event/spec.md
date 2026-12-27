## ADDED Requirements

### Requirement: The event's header and actions

The page SHALL show the event's date and start time at its Venue's local time, labelled with the Venue's time zone and, for a zone other than Asia/Tokyo, the Japan time (global/i18n "Dates and times in the zone they belong to"), its venue and its publish state as a labelled badge, and SHALL offer the actions that apply to the event's state: 公開する (publish) for a draft event, which publishes this date only, as the page's main action, and, in a menu of further actions, 中止する (cancel) for an event that is not cancelled and 公演を編集 (edit the concert), which opens the concert editor. Publishing and cancelling SHALL ask for confirmation first, naming the effect (for a draft date, that 中止する removes it from the concert, and, when fans already see it, that they keep seeing what they see now); the publish confirmation SHALL say that publishing this date alone notifies followers for this date, and point to the concert page to publish several dates with one notification, and on success the page SHALL show the new state and confirm it in the snackbar. When the publish is refused with FailedPrecondition, the snackbar SHALL say that the date cannot be published as it is and that the concert editor shows what is missing, SHALL offer no retry, and the page SHALL show the event's current state. A cancelled event SHALL show that it is cancelled and offer no action. The page SHALL have two tabs, 販売 (Sales) and 受付 (Reception), each with its own address so a tab can be reopened or shared; the page opens on 販売. An event of another Organizer, or one that does not exist, SHALL show that the event was not found with a link to its concert or to Concerts.

#### Scenario: Draft event

- **WHEN** a member opens a draft event of XX Tour 2026 on 3 November at Zepp Haneda
- **THEN** the header shows 11月3日(火) 18:00 日本時間 · Zepp Haneda with the badge 下書き and offers 公開する, with 中止する and 公演を編集 in its menu

#### Scenario: Event abroad

- **WHEN** a member opens an event of XX Tour 2027 that starts on 2027-02-20 at 19:30 at a Venue in London
- **THEN** the header shows 2月20日(土) 19:30 ロンドン時間（日本時間 2月21日(日) 04:30） with the venue

#### Scenario: Publish confirmed

- **WHEN** the member presses 公開する and confirms in the dialog
- **THEN** the badge becomes 公開中 and the snackbar says the event was published

#### Scenario: Reception tab address

- **WHEN** a member opens the Reception tab's address directly after signing in
- **THEN** the event page opens with 受付 selected

#### Scenario: Publish refused
- **WHEN** another member published the date a moment before and this member confirms the publish
- **THEN** the snackbar says that the date cannot be published as it is, no retry is offered, and the page shows 公開中

## REMOVED Requirements

### Requirement: The event header and its actions

**Reason**: A venue, date and start time used by another concert is refused when the date is saved, so the publish message about it is gone.

**Migration**: See "The event's header and actions".
