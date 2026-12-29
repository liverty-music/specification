# components/infrastructure/organizer/web/route/home Specification

## Purpose
The organizer console's first screen: the list of things that need the member now, each with the one action that resolves it, so a member who opens the console knows what to do without searching.

## Requirements

### Requirement: Home lists what needs the member, most urgent first

Home SHALL list, as one list grouped by kind under a heading per kind, items that each say what needs doing and are one target that opens where it is resolved, with no other action inside the item. Items SHALL be ordered by kinds 1 to 4 and, within a kind, by event date, earliest first. A cancelled event or concert SHALL never appear.

#### Scenario: Three kinds at once

- **WHEN** an Organizer without a payout account has a published event without a start time and a concert with a draft event
- **THEN** Home lists 要対応, then 開始時刻なし, then 下書き

### Requirement: Home items of kinds 1 and 2: payout account and scanners

The first two kinds of items on Home SHALL be:

1. 要対応 (needs action): the Organizer has no payout account yet, or its payout account is not active — labelled 登録する (set up), opening Settings at the payout account;
2. 7日以内 (within 7 days): a published event whose start, at its Venue's local time, is within the next 7 days and that has no Scanner that is Unused or InUse — labelled 発行する (issue), opening that event's Reception tab.

#### Scenario: Payout account not finished

- **WHEN** the Organizer's payout account is pending
- **THEN** Home shows 入金口座の登録が終わっていません labelled 登録する, first in the list

#### Scenario: Event next week without a scanner

- **WHEN** it is 2026-10-28 and a published event at a Venue in Tokyo starts on 2026-11-03 18:00 and has no Scanner
- **THEN** Home shows 11月3日(火) 18:00 日本時間 · 受付リンクなし labelled 発行する, and selecting the item opens that event's Reception tab

#### Scenario: Revoked scanners only

- **WHEN** the same event's only Scanner is Revoked
- **THEN** the item is still shown

### Requirement: Home items of kinds 3 and 4: start times and drafts

The last two kinds of items on Home SHALL be:

3. 開始時刻なし (no start time): a published event without a start time — labelled 設定する (set), opening the concert editor of its concert;
4. 下書き (draft): a concert that has a draft event — opening that concert's page.

#### Scenario: Published event without a start time

- **WHEN** a published event of XX Tour 2026 on 2026-12-20 has no start time
- **THEN** Home shows the event labelled 設定する, and selecting it opens the concert editor of XX Tour 2026

### Requirement: Home shows an event's date and start time at its Venue's local time

An event's date and start time SHALL be shown on Home at its Venue's local time with the labels of global/i18n "Dates and times in the zone they belong to".

#### Scenario: Event abroad next week without a scanner

- **WHEN** it is 2027-02-15 and a published event at a Venue in London starts on 2027-02-20 19:30 London time and has no Scanner
- **THEN** Home shows 2月20日(土) 19:30 ロンドン時間（日本時間 2月21日(日) 04:30） · 受付リンクなし labelled 発行する

### Requirement: A concert item opens under the first performer the Organizer represents

An item about a concert SHALL open it under the first of its performers that the Organizer represents.

#### Scenario: Draft concert

- **WHEN** XX 単独公演 has a draft event on 2026-12-20
- **THEN** Home shows XX 単独公演 · 12月20日(日) under 下書き, and selecting it opens the concert page

### Requirement: Home shows a missing payout account as an item, not as a load failure

Home SHALL show an Organizer that has no payout account yet as the 要対応 item, never as a payout status that could not be loaded.

#### Scenario: No payout account yet

- **WHEN** the Organizer has no payout account
- **THEN** Home shows 入金口座の登録が終わっていません labelled 登録する, first in the list, selecting it opens Settings at the payout account, and Home does not say the payout status could not be loaded

### Requirement: Nothing to do is said plainly

When no item applies, Home SHALL say that nothing needs attention and offer a link to Concerts. When one of the sources cannot be read, Home SHALL show the items it could read, say which part could not be loaded, and offer 再試行 (retry) for that part.

#### Scenario: All clear

- **WHEN** the payout account is active and no event or concert matches an item
- **THEN** Home says nothing needs attention and links to Concerts

#### Scenario: Payout status unavailable

- **WHEN** the payout account cannot be read but the concerts can
- **THEN** Home shows the concert items and says the payout status could not be loaded, with 再試行
