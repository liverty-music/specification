## MODIFIED Requirements

### Requirement: Onboarding progress in the page header
While the fan is onboarding, the Discovery screen SHALL show, at the trailing end of the page header, how close the fan's timetable is to ready, so that it takes no height from the bubble field. Its value SHALL be (followed artists without a found concert) / 5 + (followed artists with a found concert) / 3, capped at 1, where a concert is found for an artist when the catalog lookup after its follow returns at least one concert. Below 1 it SHALL show a ring filled to the value in the same gradient the onboarding progress bar used, the text 「完成まで」 and the value in percent; the ring SHALL move to a new value with a short animation (none with a reduced-motion preference). At 1 it SHALL become a link labelled 「完成しました！」 that opens the Timetable, with an icon of the finished timetable that invites the tap in place of an arrow; its accessible name also says where it leads (「タイムテーブルを見る」). For a fan whose onboarding story is the tier list (stories/recommend-liverty-music-to-a-friend "A friend from a tier list makes one first"), the link SHALL instead be labelled 「次へ」, open My Artists on the Tier view, carry the Tier view's glyph in place of the timetable icon, and its accessible name also says where it leads (「Tier 表を作る」). A concert is found only when it is on or after today's date in Japan; a lookup that returns only past concerts finds none. It SHALL expose its value to assistive technology as a progress value from 0 to 100 percent, labelled 「タイムテーブル完成まで」. It SHALL be shown only on Discovery's artist bubbles: hidden in search mode and on the Concerts view, and not shown once onboarding is complete. When the notification bell also shows in the header, the progress SHALL sit before the bell.

#### Scenario: Follow without a found concert
- **WHEN** an onboarding fan with no follows follows an artist whose catalog lookup returns no concert
- **THEN** the header progress shows 20 percent

#### Scenario: Follow with a found concert
- **WHEN** an onboarding fan with no follows follows an artist whose catalog lookup returns 2 concerts
- **THEN** the header progress first shows 20 percent after the follow, and 33 percent once the lookup returns

#### Scenario: Every follow advances the progress
- **WHEN** an onboarding fan follows 2 artists with found concerts and then 1 artist without a found concert
- **THEN** the header progress moves from 67 percent to 87 percent

#### Scenario: Ready by follows alone
- **WHEN** an onboarding fan follows 5 artists and no lookup finds a concert
- **THEN** the header progress becomes the 「完成しました！」 link

#### Scenario: Ready by found concerts
- **WHEN** an onboarding fan follows 3 artists and each lookup finds at least one concert
- **THEN** the header progress becomes the 「完成しました！」 link

#### Scenario: Only past concerts
- **WHEN** an onboarding fan with no follows follows an artist whose catalog lookup returns 4 concerts, all before today
- **THEN** the header progress shows 20 percent, and no snack says that concerts were found

#### Scenario: A friend from a tier list
- **WHEN** an onboarding guest who arrived from a shared tier list reaches a value of 1
- **THEN** the header progress becomes the 「次へ」 link, and tapping it opens My Artists on the Tier view

#### Scenario: Button opens the Timetable
- **WHEN** the fan taps the 「完成しました！」 link
- **THEN** the Timetable opens

#### Scenario: Already ready when Discovery opens
- **WHEN** an onboarding guest whose stored follows already reach a value of 1 opens Discovery
- **THEN** the link is shown as soon as the follows and their lookups are restored, without a further follow

#### Scenario: The progress takes no height from the bubble field
- **WHEN** the header progress is shown on a 375 px wide screen
- **THEN** the bubble field starts directly under the search bar, and the page header keeps the height it has without the progress
- **AND** the page title, the progress and the 「完成しました！」 link are each shown in full on one line

#### Scenario: Search mode hides the progress
- **WHEN** the fan types in the search bar
- **THEN** the header progress is hidden, and returns when search mode ends

#### Scenario: Onboarding complete
- **WHEN** a fan whose onboarding is complete opens Discovery
- **THEN** no onboarding progress is shown in the page header

#### Scenario: Screen reader
- **WHEN** assistive technology reads the header progress at 40 percent
- **THEN** it announces the label 「タイムテーブル完成まで」 and a progress value of 40 percent

### Requirement: Snack announces an artist's upcoming live events
The system SHALL provide instant feedback about available live events with a snack. A live event counts as upcoming when it is on or after today's date in Japan.

#### Scenario: Live event notification on artist follow
- **WHEN** a user follows an artist
- **AND** the artist has upcoming live events in the catalog
- **THEN** the system SHALL display a snack with the message 「{{name}}の開催予定のライブが見つかりました！」
- **AND** the snack SHALL stay for the duration the snack-bar surface sets for its length, then fade out

#### Scenario: No notification for an artist with only past events
- **WHEN** a user follows an artist whose catalog lookup returns only concerts before today
- **THEN** the system SHALL NOT display a snack

#### Scenario: No notification for artists without events
- **WHEN** a user taps an artist bubble
- **AND** the artist has no upcoming live events in the database
- **THEN** the system SHALL NOT display a snack
- **AND** the bubble absorption animation SHALL proceed normally
