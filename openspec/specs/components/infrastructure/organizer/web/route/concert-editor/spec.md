# Concert Editor

## Purpose

The organizer console screen where a member creates or edits a concert, including its cover image.

## Requirements

### Requirement: A new cover image is previewed while it is processed

After the member picks a cover image, the editor SHALL show that image from the member's device at once and SHALL say that the optimised image is still being processed. Once the processed image is available, the editor SHALL show it instead, without the member reloading the editor. There is no processing status to wait for; the preview simply gives way to the processed image.

#### Scenario: Image just uploaded

- **WHEN** a member picks a new cover image for a concert
- **THEN** the editor shows the picked image with a note that the optimised image is still being processed

#### Scenario: Processed image available

- **WHEN** the processed cover image becomes available while the editor is open
- **THEN** the editor shows the processed image and the note is gone

### Requirement: A concert saved while its cover is processed shows the picked image

Until the processed cover image is available, saving the concert SHALL keep showing the picked image, never the previous cover: the concert page the save returns to SHALL show the picked image with the processing note, and SHALL show the processed image once it is available.

#### Scenario: Saved before processing finished

- **WHEN** a member picks a new cover image for a concert that has a cover and saves before the new image is processed
- **THEN** the concert page opens and shows the picked image with the processing note, not the previous cover, until the processed image replaces it

### Requirement: A published concert is corrected, not rewritten

The editor SHALL show each event's publish state. For a PUBLISHED event it SHALL show the venue and date as fixed and offer no way to remove the event; a CANCELLED event SHALL be shown as 中止 (cancelled) and not be editable. Once the concert has a PUBLISHED or CANCELLED event, the type, source page and visibility SHALL be shown as fixed, and the performers SHALL stay editable.

#### Scenario: Published event's venue is fixed
- **WHEN** a member edits a concert with a PUBLISHED event
- **THEN** that event's venue and date are shown as fixed and the event has no remove control

### Requirement: A date added to a published concert is a draft

An event the member adds to a published concert SHALL be saved as a draft and shown as such until it is published.

#### Scenario: Additional date saved as a draft
- **WHEN** a member adds a date to a published concert and saves
- **THEN** the save succeeds and the new date is shown as a draft

### Requirement: The editor says that a start time on sale is fixed

When a save is refused because tickets for an event are already on sale and its start time was changed, the editor SHALL say that the start time is fixed once tickets are on sale.

#### Scenario: Start time already on sale
- **WHEN** a member changes the start time of an event whose tickets are on sale and saves
- **THEN** the editor says the start time is fixed once tickets are on sale, and nothing is saved

### Requirement: The venue is found by search

For each event the editor SHALL offer a venue field that searches the map catalog as the member types: 500 ms after the member stops typing, once the text has at least 3 characters when it contains a Japanese character, or at least 5 characters otherwise, the field SHALL list up to 5 matching places with their name and address, and the member picks one with the pointer or the keyboard. Only the results for the latest text SHALL be shown. The list SHALL credit Google Maps as the source.

#### Scenario: Pick a venue

- **WHEN** a member types Zepp Haneda and picks Zepp Haneda (TOKYO), 大田区羽田空港 from the list
- **THEN** the event's venue is that place and its name and address are shown in the field

#### Scenario: Short Japanese name

- **WHEN** a member types 武道館 and pauses
- **THEN** the field lists matching places without any other action

#### Scenario: Short Latin text

- **WHEN** a member types Zepp and pauses
- **THEN** no search runs until the text has 5 characters

#### Scenario: Typing on

- **WHEN** a member types LIQUID, pauses, then types ROOM before the first results arrive
- **THEN** only the results for LIQUIDROOM are shown

#### Scenario: Keyboard pick

- **WHEN** the list is open and the member presses the down arrow twice and Enter
- **THEN** the second place is picked and the list closes

### Requirement: The venue field says when it finds nothing or cannot search

When nothing matches the text in the venue field, the field SHALL say so and ask for another name. When the search is unavailable, the field SHALL say so and offer 再試行.

#### Scenario: No match

- **WHEN** the search for a typed name finds no place
- **THEN** the field says no place was found and asks for another name, and the event has no venue

#### Scenario: Search unavailable

- **WHEN** the map catalog cannot be reached during a search
- **THEN** the field says the search is unavailable and offers 再試行, and the event has no venue

### Requirement: An event's venue is a picked place

The editor SHALL never ask for a place id, and an event's venue SHALL be a picked place: a typed name alone is never saved. The editor SHALL NOT save while an event has no picked place; the field in error SHALL say a venue must be picked from the results.

#### Scenario: Typed name not picked

- **WHEN** a member types a venue name, does not pick a result and saves
- **THEN** nothing is saved, the venue field says a venue must be picked from the results, and focus moves there

### Requirement: An unchanged venue is kept on save

Saving a concert SHALL keep the venue of every event whose venue the member did not change, including the place it was matched to.

#### Scenario: Title change only

- **WHEN** a member opens a concert whose event is at Zepp Haneda, changes only the title and saves
- **THEN** the event is still at the same Zepp Haneda venue

### Requirement: Save gives feedback and returns to where the editor was opened

Saving SHALL show progress in the save button and ignore repeated presses. A successful save SHALL return to the page the editor was opened from (the concert page; for a new concert, the new concert's page), which shows the saved values, and SHALL say so in the snackbar.

#### Scenario: Saved

- **WHEN** a member opens the editor from the concert page, changes the description and saves
- **THEN** the concert page opens with the saved values and the snackbar says 変更を保存しました

#### Scenario: New concert

- **WHEN** a member creates a new concert and saves
- **THEN** the new concert's page opens and the snackbar says it was created

### Requirement: An error, a failed save or leaving does not lose the member's entries

A field error SHALL be shown next to the field and the first field in error SHALL receive focus. A failed save SHALL keep the editor open with everything the member entered and offer 再試行 in the snackbar. Leaving without saving SHALL be offered as キャンセル (Cancel), and the editor SHALL guard unsaved changes when the member leaves.

#### Scenario: Missing performer

- **WHEN** a member saves without a performer
- **THEN** the error is shown next to the performers and focus moves there

### Requirement: Visibility is chosen before publishing

The editor SHALL offer the concert's type as a choice of 単独公演 (single show), ツアー (tour) and フェス (festival), all visible at once, and its visibility as a choice of two, each with its effect: 公開 (PUBLIC: shown in fan lists, and followers are notified when it is published) and 限定公開 (UNLISTED: not shown in fan lists, and no follower is notified). A new concert SHALL start as 公開. Once the concert has a published or cancelled date, the visibility SHALL be shown as fixed.

#### Scenario: Unlisted concert created

- **WHEN** a member creates a concert and chooses 限定公開
- **THEN** the concert is saved as UNLISTED, and publishing it later notifies no follower

#### Scenario: Visibility fixed after publish

- **WHEN** a member edits a concert with a published date
- **THEN** the visibility is shown and cannot be changed

### Requirement: Each date's per-account limit

The editor SHALL show, for each event, 1アカウントの上限 (per-account limit): the most tickets one account may hold for that date across every sale, seat type and official resale, as a whole number from 1 to 10, starting at 4 for a new date. A value outside 1 to 10 SHALL be shown as an error next to the field, and nothing is saved. Once the event is PUBLISHED, the limit SHALL be shown read-only, with the note that it is fixed once the date is published, and saving SHALL leave it as it is.

#### Scenario: New date
- **WHEN** a member adds a date to a concert
- **THEN** its 1アカウントの上限 is 4

#### Scenario: Group tickets
- **WHEN** a member sets 1アカウントの上限 to 6 for a DRAFT date and saves
- **THEN** the date's per-account limit is 6

#### Scenario: Above one admission code
- **WHEN** a member enters 11
- **THEN** an error is shown next to the field and nothing is saved

#### Scenario: Published date
- **WHEN** the date is PUBLISHED
- **THEN** its 1アカウントの上限 is shown read-only with the note that it is fixed once the date is published

### Requirement: The member confirms the name, country, area and time zone of a new venue

After the member picks a place, the venue field SHALL read it with VenueService.ResolvePlace. When no Venue holds the place, the field SHALL show four inputs, prefilled from the place, each of which the member may change: 会場名 (venue name), 国 (country), 地域 (area) and タイムゾーン (time zone). 会場名 SHALL be prefilled with the place's name and is required. Saving SHALL send the 会場名, area and time zone the member left in the field, never the place's own values unseen by the member.

#### Scenario: Place in Japan prefilled

- **WHEN** a member picks Zepp Haneda (TOKYO), which no Venue holds
- **THEN** 会場名 shows Zepp Haneda (TOKYO), 国 shows 日本, 地域 lists the 47 prefectures grouped under the eight regions with 東京都 selected, and タイムゾーン shows 日本 as text

#### Scenario: Place abroad prefilled

- **WHEN** a member picks Gocheok Sky Dome, which no Venue holds
- **THEN** 国 shows 韓国, 地域 shows ソウル特別市 selected, and タイムゾーン shows ソウル as text

#### Scenario: Member renames the venue and changes the area

- **WHEN** the member changes 会場名 to Zepp Haneda, selects 神奈川県 instead of 東京都 and saves
- **THEN** the event's new Venue is saved with the name Zepp Haneda, the area JP-14 and the time zone Asia/Tokyo

### Requirement: A picked place that is already a Venue is shown as text

When the picked place is already a Venue, the venue field SHALL show that Venue's name, its area by name in the member's language and its time zone by name as text, and offer no input for them.

#### Scenario: Place already a Venue

- **WHEN** a member picks a place that a Venue named Zepp Namba (OSAKA) in JP-27 holds
- **THEN** the field shows Zepp Namba (OSAKA), 大阪府 and 日本 as text, and no 会場名, 国, 地域 or タイムゾーン input

### Requirement: The country and area inputs of a new venue

国 SHALL be a select of the countries read with AreaService.ListCountries, each by its name in the member's language, preselected with the place's country. 地域 SHALL list the first-level Areas of the chosen country, read with AreaService.ListByCountry, by name in the member's language and grouped under the country's regions (関東, 近畿 and so on for Japan; one ungrouped list without regions). It is required, and preselected with the area the place's address suggests, or with none without a suggestion.

#### Scenario: No suggested area

- **WHEN** the picked place has no suggested area
- **THEN** 地域 has none selected, and saving says an area must be chosen until one is

### Requirement: The time zone input of a new venue

タイムゾーン SHALL always be shown and is required. When the chosen country has more than one time zone, it SHALL be a select of the country's zones, each by name and its current offset from UTC (`ロサンゼルス (UTC−8)`), preselected with the place's zone, or with none when there is no zone; when the country has one zone, it SHALL be that zone's name as read-only text. Choosing an Area that lies wholly in one time zone SHALL select that zone.

#### Scenario: Country with several time zones

- **WHEN** a member picks a place in Los Angeles that no Venue holds
- **THEN** 地域 shows カリフォルニア州 selected, and タイムゾーン is a select of the United States' zones with ロサンゼルス (UTC−8) selected

#### Scenario: Several zones and none suggested

- **WHEN** the picked place is in a country with more than one zone and the place has no zone
- **THEN** タイムゾーン has none selected, and saving says a time zone must be chosen until one is

### Requirement: Another country replaces the area and time zone choices

Choosing another 国 SHALL replace the 地域 list and the タイムゾーン choices with that country's, clear the 地域 selection, and select the country's zone when it has only one, or clear the selection otherwise.

#### Scenario: Member changes the country

- **WHEN** the member changes 国 from 日本 to 韓国
- **THEN** 地域 lists the first-level Areas of South Korea with none selected, and タイムゾーン shows ソウル as text

### Requirement: A new venue is not saved incomplete or unread

The editor SHALL NOT save while a new venue has an empty 会場名, no area or no time zone; the field in error SHALL say what must be filled in. When the place, the countries, or the country's areas and zones cannot be read, the field SHALL say so and offer 再試行, and the event has no venue.

#### Scenario: Place cannot be read

- **WHEN** the place cannot be read after the member picks it
- **THEN** the field says the place cannot be read and offers 再試行, and the event has no venue

### Requirement: Event times are entered at the venue's local time on a 24-hour clock

The editor SHALL take each event's date, open time and start time as the wall-clock date and times at the event's venue, whatever the device's time zone or language. Each time SHALL be entered as an hour from 00 to 23 and a minute in steps of 5, with no AM or PM. A time that does not exist at the venue on that date, because the clocks move forward then, SHALL be shown as an error next to the time, and nothing is saved.

#### Scenario: Device in another time zone

- **WHEN** a member whose device is set to London time enters a start time of 18:00 for a date at a venue in Tokyo and saves
- **THEN** the event starts at 18:00 Japan time, and reopening the editor shows 18:00 日本時間

#### Scenario: Time skipped by the clocks moving forward

- **WHEN** a member enters 開演 02:30 on 2027-03-14 for a date at a venue in New York and saves
- **THEN** an error next to the start time says the time does not exist at the venue on that date, and nothing is saved

#### Scenario: Device using a 12-hour clock

- **WHEN** a member whose device shows times as 6:00 PM opens the editor
- **THEN** the time fields show hours 00 to 23 and no AM or PM

### Requirement: Each date row names its venue's time zone

After its times, each date row SHALL show the name of its venue's time zone followed by 時間 (`ソウル時間`), and, when that zone is not Asia/Tokyo, the start time in Japan time in parentheses, with its date when it falls on another date. A row whose venue has no time zone yet SHALL show no zone. Changing a row's venue or time zone SHALL keep the entered date and times and update the zone's name and the Japan time.

#### Scenario: Venue in Japan

- **WHEN** a member enters 開演 18:00 for a date at Zepp Haneda
- **THEN** the row shows 日本時間 after the times and no Japan time in parentheses

#### Scenario: Venue abroad

- **WHEN** a member enters 開場 17:30 and 開演 18:30 on 2027-03-14 for a date at Gocheok Sky Dome in Seoul
- **THEN** the row shows ソウル時間 (日本時間 18:30) after the times

#### Scenario: Japan time on another date

- **WHEN** a member enters 開演 19:30 on 2027-02-20 for a date at a venue in London
- **THEN** the row shows ロンドン時間 (日本時間 2月21日(日) 04:30) after the times

### Requirement: The values a new date starts with

A new concert's first date SHALL start with 開場 (doors) 17:00 and 開演 (start) 19:00. Adding a date SHALL copy the previous date's venue, date, open time and start time into the new one.

#### Scenario: Defaults of a new concert

- **WHEN** a member creates a concert
- **THEN** its first date shows 開場 17:00 and 開演 19:00

#### Scenario: Another night at the same venue

- **WHEN** a date at Zepp Haneda on 3 November with 開場 17:00 and 開演 18:00 is followed by 日程を追加
- **THEN** the new date shows Zepp Haneda, 3 November, 17:00 and 18:00, ready to change the date

### Requirement: The editor asks whether a date is a concert fans already see

Once a new or draft date has a picked venue and a date, the editor SHALL read the discovered concerts there with ConcertService.ListByPlace, and again when either changes. For a published date it SHALL read them when the member changes its start time. When there is one, the date row SHALL ask この公演ですか？ (is it this concert?) and show each concert's title, performers and start time, 開演時間未定 when it is unknown, with the choices この公演です and 別の公演です.

#### Scenario: Discovered concert without a start time

- **WHEN** a member picks Zepp Haneda and 2027-03-01, where a discovered concert has no start time
- **THEN** the row asks この公演ですか？ with the concert's title and performers and 開演時間未定, and only この公演です can be chosen

#### Scenario: Nothing there

- **WHEN** no discovered concert is at the venue on the date
- **THEN** the row asks nothing

### Requirement: A date is saved as the concert the member names

After この公演です the editor SHALL fill the date's empty times from the concert, say that fans already see this concert and that what the member enters stays hidden until it is published, and save the date as that concert, whose venue and date it SHALL then show as fixed, with the reason. 別の公演です SHALL be available only when the date and the concert both have a start time and the two differ; otherwise the row SHALL say that a second concert on the day needs its own start time.

#### Scenario: Member confirms

- **WHEN** the member chooses この公演です, enters 開演 18:00 and saves
- **THEN** the date is saved as a draft of that concert, and its venue and date are shown as fixed

#### Scenario: Two shows on one day

- **WHEN** the discovered concert starts at 13:00, the date starts at 18:00, and the member chooses 別の公演です
- **THEN** the date is saved as a concert of its own

#### Scenario: Start time of a published date corrected

- **WHEN** a member changes a published date from 17:00 to 18:00 where a discovered concert starts at 18:00, and chooses この公演です
- **THEN** the save succeeds, the date starts at 18:00, and the discovered concert is no longer a second one

### Requirement: An unanswered question keeps the date from being saved

The editor SHALL NOT save while a question that decides whether the date can be saved is unanswered: when either start time is unknown or the two are equal. Focus SHALL move to the question.

#### Scenario: Question not answered

- **WHEN** the member saves while the discovered concert has no start time and no choice was made
- **THEN** nothing is saved and focus moves to the question

### Requirement: A concert found while editing is asked about

When a save fails because another event is at the venue on that date, the editor SHALL keep everything entered, read the discovered concerts again, and show the question when there is one; otherwise it SHALL say that the venue and date already have a concert and that Liverty Music can be asked when it is another one.

#### Scenario: Concert found while editing

- **WHEN** discovery stores a concert at the venue and date after the row was filled in, and the member saves
- **THEN** the save fails, the entered values stay, and the row asks この公演ですか？

### Requirement: Times the member did not enter do not stay

The editor SHALL empty a time it put in a date and the member did not change: a new concert's default 開場 and 開演 when the question first shows, and a concert's times when the date stops being that concert, because the member chooses another one or 別の公演です, changes the venue or date, or the concert is no longer found. A time the member entered SHALL stay.

#### Scenario: Default times copied to another date

- **WHEN** a member adds a date that copies the untouched default times and gives it a day where a discovered concert is
- **THEN** its 開場 and 開演 are empty

#### Scenario: Another concert chosen

- **WHEN** the member chooses the 13:00 concert, then the 18:00 one, and then changes the date to one with no concert
- **THEN** 開演 follows the second choice to 18:00, and is empty after the date changes

#### Scenario: Another show after all

- **WHEN** the member chooses この公演です on a concert opening at 17:00, enters 開演 19:30 and chooses 別の公演です
- **THEN** 開場 is empty and 開演 stays 19:30

#### Scenario: Chosen concert gone

- **WHEN** a save is refused and the concert the member chose is no longer found
- **THEN** the times filled from it are empty

### Requirement: A published date that is a discovered concert

For a published date, choosing この公演です SHALL instead say that saving makes the date and that concert one.

#### Scenario: Published date confirmed
- **WHEN** a member changes a published date's start time where a discovered concert starts then, and chooses この公演です
- **THEN** the editor says that saving makes this date and that concert one
