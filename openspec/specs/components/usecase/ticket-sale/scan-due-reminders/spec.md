# components/usecase/ticket-sale/scan-due-reminders Specification

## Purpose
TicketSaleReminderUseCase.ScanDueReminders runs every 15 minutes. For each TicketSale with a pending milestone, discovered or an Organizer's, it works out which reminder stages have become due for each fan tracking the sale (an event the sale names, or any event of its Series when a discovered sale is series-wide). It requests each reminder once for each fan, sale and stage (a later run starts no second delivery, and DeliverReminder tries a failing push again for itself), with due times adjusted to the fan's time zone and quiet hours, and returns the number of reminders requested.

## Requirements

### Requirement: Runs every 15 minutes over sales with a pending milestone

ScanDueReminders SHALL run every 15 minutes, which is shorter than the tightest reminder lead (30 minutes before a first-come sale opens). Each run SHALL evaluate the sales returned by TicketSale.ListWithPendingMilestones with a lookahead of 7 days and a lookback of 2 hours, discovered sales and an Organizer's sales alike, and SHALL return the number of reminders it requested.

#### Scenario: Scan cadence
- **WHEN** 15 minutes have passed since the last run
- **THEN** ScanDueReminders runs again

#### Scenario: Sale opening in 3 days
- **WHEN** a sale opens in 3 days
- **THEN** the sale is evaluated on every run from now on

#### Scenario: Organizer's sale is evaluated
- **WHEN** an Organizer's lottery of a Published Series opens in 3 days
- **THEN** the sale is evaluated on every run from now on, like a discovered sale

### Requirement: A sale that cannot be evaluated does not stop the others

When listing the sales with a pending milestone fails, the run of ScanDueReminders SHALL fail; when evaluating one sale fails, that sale SHALL be skipped and the others evaluated.

#### Scenario: One sale fails
- **WHEN** the audience of one sale cannot be read
- **THEN** that sale is skipped and the other sales are evaluated

### Requirement: Delivery is delegated to DeliverReminder

ScanDueReminders SHALL NOT deliver reminders or record them as sent; it SHALL start TicketSaleReminderDeliveryUseCase.DeliverReminder for each requested reminder, with its fan, sale, stage and the fan's linked event. Each start SHALL be named after the fan, the sale and the stage, so a later run starts no reminder a second time.

#### Scenario: Reminder requested
- **WHEN** ScanDueReminders requests a reminder
- **THEN** DeliverReminder runs once for it and nothing is recorded as sent by the scan

#### Scenario: Run repeated in the same period
- **WHEN** the run of 18:30 is repeated at 18:37 and requests the same reminder again
- **THEN** DeliverReminder runs once for that fan, sale and stage

#### Scenario: Not yet recorded as sent
- **WHEN** the run of 18:30 requested a reminder whose push failed, and the run of 18:45 finds the stage still due and not recorded as sent
- **THEN** no second DeliverReminder starts for that fan, sale and stage

### Requirement: Quiet hours by stage

ScanDueReminders SHALL NOT send a reminder in the fan's quiet window, 22:00 to 08:00 in the fan's time zone, falling back to Asia/Tokyo when the fan's time zone is unset or not recognised. A stage due inside the window SHALL move as follows:

- A FirstCome sale's `APPLY_OPEN` moves earlier, to 21:00 just before that window begins, so it still arrives before the sale opens.
- Every other stage moves later, to the next 08:00.

#### Scenario: First-come sale at midnight
- **WHEN** a FirstCome sale opens at 00:00, so its `APPLY_OPEN` anchor is 23:30
- **THEN** the reminder becomes due at 21:00 that evening

#### Scenario: Lottery opening during the night
- **WHEN** a Lottery sale opens at 02:00 in the fan's time zone
- **THEN** its `APPLY_OPEN` reminder becomes due at 08:00 that morning

#### Scenario: Close reminder at night
- **WHEN** a Lottery sale closes at 23:59, so its `APPLY_CLOSE_24H` anchor is 23:59 the day before
- **THEN** the reminder becomes due at 08:00 on the closing day

#### Scenario: Time zone fallback
- **WHEN** a fan's time zone is unset or not a recognised time zone
- **THEN** the quiet window and due times are evaluated in Asia/Tokyo

### Requirement: A reminder's message names the sale and the tour

Each reminder's message SHALL be the one the Notification entity renders for a sales_reminder of the sale, the stage and the fan's linked event, in the fan's preferred language: it names the stage, the start or end time, the artist alone as its title and the series title on its last line. The same message SHALL be used for a discovered sale and for an Organizer's sale.

#### Scenario: Lottery closing in Japanese
- **WHEN** an `APPLY_CLOSE_24H` reminder is built in Japanese for the series King Gnu 10th Anniversary Opening Live “KICKOFF” by King Gnu, whose lottery closes on 22 October 23:59 Asia/Tokyo
- **THEN** the title is King Gnu and the body is まもなく抽選締切!! 10/22(木) 23:59まで followed by a line break and the series title

#### Scenario: Deferred close reminder keeps the absolute deadline
- **WHEN** an `APPLY_CLOSE_24H` reminder is deferred to 08:00 on the closing day
- **THEN** its body still states the end time, and nothing in it says how many hours are left

### Requirement: A reminder links to the fan's linked event

The link of each reminder SHALL be the one the Notification entity renders for the fan's linked event, as returned by TicketJourney.ListUserIDsTrackingSeries or TicketJourney.ListUserIDsTrackingEvents: the concert page when the event's Series is first-party, and the event's entry on the timetable when it is a discovered concert, which has no concert page.

#### Scenario: Link to the tracked event
- **WHEN** a fan's linked event in the series is its 1 November event
- **THEN** the reminder links to the 1 November event as the Notification entity renders it: its concert page for a first-party Series, its entry on the timetable for a discovered concert

### Requirement: A stage is requested while it is due

For each fan and each stage that applies to the sale, ScanDueReminders SHALL request a reminder when all of these hold:

- the stage's due time has passed
- the stage has not expired
- TicketSaleReminder.ListSentStages does not show that stage as sent to that fan

The due time of a stage SHALL be its anchor. For a discovered sale, a stage whose anchor is earlier than the sale's find time SHALL NOT be requested.

#### Scenario: First-come sale about to open
- **WHEN** a FirstCome sale opens at 19:00 and the time is 18:30
- **THEN** an `APPLY_OPEN` reminder is requested for each tracking fan

#### Scenario: Lottery opens
- **WHEN** a Lottery sale's start time has just passed and `APPLY_OPEN` was not sent to a tracking fan
- **THEN** an `APPLY_OPEN` reminder is requested for the fan

#### Scenario: Already sent
- **WHEN** `APPLY_OPEN` was already recorded as sent to the fan
- **THEN** no reminder is requested again

#### Scenario: Milestone already past when the sale was discovered
- **WHEN** a discovered Lottery sale is discovered at 12:00 on the day its application opened at 10:00
- **THEN** no `APPLY_OPEN` reminder is ever requested for it

### Requirement: A fan who joins late is reminded until the stage expires

A stage expires as follows:

| stage | method | expires at |
|---|---|---|
| `APPLY_OPEN` | FirstCome | the start time |
| `APPLY_OPEN` | Lottery | the end time |
| `APPLY_CLOSE_24H` | Lottery | the end time |

A fan who joins the stage's audience after a stage's due time but before it expires SHALL still be reminded of it on the next run while the sale is listed. A fan who joins it after a stage has expired SHALL NOT be reminded of it.

#### Scenario: First-come sale already open
- **WHEN** a fan starts tracking at 19:05 a FirstCome sale that opened at 19:00
- **THEN** no `APPLY_OPEN` reminder is requested for that fan

#### Scenario: Organizer's sale created after it opened
- **WHEN** an Organizer creates a Lottery sale at 12:00 whose start time was 10:00 the same day and whose end time is 5 days later
- **THEN** an `APPLY_OPEN` reminder is requested for each tracking fan on the next run

#### Scenario: Application window closed before the open reminder was sent
- **WHEN** a fan starts tracking after a Lottery sale's end time and `APPLY_OPEN` was never sent to that fan
- **THEN** no `APPLY_OPEN` reminder is requested for that fan

### Requirement: A reminder is not lost when a read or a request fails

When the sent stages cannot be read with TicketSaleReminder.ListSentStages, ScanDueReminders SHALL request the due reminders anyway and rely on DeliverReminder not to repeat a sent one. A request that cannot be queued SHALL be skipped and retried by a later run.

#### Scenario: Reminder request cannot be queued
- **WHEN** the request for a fan's due `APPLY_OPEN` reminder cannot be queued
- **THEN** the request is skipped and retried by a later run

### Requirement: The audience is the fans tracking the sale

For each stage of a sale ScanDueReminders SHALL consider exactly the fans returned by TicketJourney.ListUserIDsTrackingEvents for the events the sale names. For a series-wide discovered sale it SHALL consider exactly the fans returned by TicketJourney.ListUserIDsTrackingSeries for the sale's series, and for a sale that names no event and is not series-wide it SHALL consider nobody. Each fan comes with their linked event, and nobody else is considered.

#### Scenario: Tracking fan
- **WHEN** a discovered sale is series-wide, ListUserIDsTrackingSeries returns a fan for the sale's series and the `APPLY_OPEN` stage is due
- **THEN** a reminder is requested for that fan

#### Scenario: Discovered sale for some events of the tour
- **WHEN** a discovered lottery names the tour's Miyagi and Kanagawa events, fan A tracks the Miyagi event and fan B tracks only the Fukuoka event
- **THEN** reminders for that lottery are requested for fan A and not for fan B

#### Scenario: Sale for no event
- **WHEN** a discovered lottery names no event and is not series-wide because the events it named were deleted, and the `APPLY_OPEN` stage is due
- **THEN** no reminder is requested for any fan

#### Scenario: Organizer's sale for some events of the tour
- **WHEN** an Organizer's lottery names the tour's Tokyo event only, fan A tracks the Tokyo event and fan B tracks only the Osaka event
- **THEN** reminders for that lottery are requested for fan A and not for fan B

#### Scenario: Fan no longer listed
- **WHEN** a fan was listed on an earlier run but the list of fans for the sale no longer returns them when a lottery's closing reminder becomes due
- **THEN** no `APPLY_CLOSE_24H` reminder is requested for that fan

### Requirement: A fan with an unreadable profile gets no reminder request

A fan whose profile cannot be read SHALL be skipped by ScanDueReminders.

#### Scenario: Reminder audience profile unreadable
- **WHEN** the profile of a fan listed for a sale cannot be read while a stage is due
- **THEN** that fan is skipped
