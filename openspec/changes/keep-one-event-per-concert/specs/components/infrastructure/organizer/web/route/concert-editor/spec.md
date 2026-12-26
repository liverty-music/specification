## ADDED Requirements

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
