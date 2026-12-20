## MODIFIED Requirements

### Requirement: Following artists on Discovery

The system SHALL provide an engaging, gamified interface for users to discover and follow artists from the catalog's artist listings. A guest's follows are kept on the device and not sent to the server; a signed-in fan's follows are sent to the server. After each follow the system SHALL look up the artist's concerts already in the catalog and count the followed artists that have upcoming concerts; it SHALL NOT start a concert search itself (a first follow starts one on the server, as the story stories/follow-an-artist describes). A follow SHALL show at once; following an artist that is already followed SHALL change nothing; when a signed-in fan's follow fails, it SHALL be undone, the artist's bubble returns and an error snack is shown, except as follows. When the fan already follows as many artists as their plan allows (a guest: 30), the follow SHALL NOT be made and the follow-limit sheet SHALL open for the tapped artist instead; when the server refuses a follow because the fan is at the limit, the follow SHALL be undone, the bubble returns and the same sheet opens, with no error snack. When the server refuses it because the fan has newly followed 50 artists today, the follow SHALL be undone and a snack SHALL say 「今日フォローできるのは50組までです。明日またお試しください。」 This applies to a follow from a bubble and from a search result alike. While the fan is onboarding, the onboarding progress in the page header SHALL show how close the timetable is to ready and SHALL turn into a link to the Timetable when ready. Navigation to the Timetable is never forced. While the onboarding progress is below 100%, the Timetable tab of the bottom navigation keeps the fan on Discovery (story complete-onboarding, "Onboarding is one latched state"); from 100% on, the fan opens the Timetable at their own pace.

#### Scenario: Guest user follows artist via bubble tap

- **WHEN** a guest user (in onboarding) taps an artist bubble
- **THEN** the system SHALL trigger the absorption animation
- **AND** the system SHALL keep the follow on the device
- **AND** the system SHALL look up the artist's concerts already in the catalog
- **AND** the system SHALL NOT call any backend RPC for the follow operation itself

#### Scenario: Guest follow default hype level

- **WHEN** a guest follows an artist
- **THEN** the follow is kept on the device at hype level Nearby

#### Scenario: Ready timetable is offered without a spotlight

- **WHEN** an onboarding fan's follows reach the ready value of the onboarding progress
- **THEN** the header progress becomes the 「完成しました！」 link
- **AND** no guide is shown on the bottom navigation
- **AND** the fan MAY open the Timetable from the Timetable tab whenever they choose

#### Scenario: Pre-seeded follows on page reload

- **WHEN** the discovery page loads during onboarding
- **THEN** the system SHALL restore the follows kept on the device into the active follow list
- **AND** the system SHALL look up the catalog's concerts for every restored artist

#### Scenario: Snack notification on concert found

- **WHEN** the lookup for a followed artist finds at least one concert in the catalog
- **THEN** the system SHALL display a snack notification indicating the artist has upcoming events

#### Scenario: Following an already-followed artist

- **WHEN** a fan taps an artist they already follow
- **THEN** nothing changes and no request is sent

#### Scenario: Signed-in follow fails

- **WHEN** a signed-in fan follows an artist and the follow fails
- **THEN** the artist is no longer shown as followed and its bubble returns to the field
- **AND** an error snack tells the fan that the follow failed

#### Scenario: Signed-in fan at the limit taps a bubble

- **WHEN** a LIVE HOUSE fan who follows 30 artists taps an artist bubble
- **THEN** no follow is made, the bubble stays in the field, and the follow-limit sheet opens

#### Scenario: Server refuses at the limit

- **WHEN** a signed-in fan follows an artist and the server refuses it because the fan is at the limit
- **THEN** the artist is no longer shown as followed, its bubble returns, the follow-limit sheet opens, and no error snack is shown

#### Scenario: Guest at 30 taps a bubble

- **WHEN** a guest who follows 30 artists taps an artist bubble
- **THEN** no follow is kept on the device and the follow-limit sheet opens with the Sign Up invitation
- **AND** the sheet stays open until the fan closes it, also when the bubble was tapped on a touch screen

#### Scenario: Daily cap reached

- **WHEN** a signed-in fan follows an artist and the server refuses it because the fan has newly followed 50 artists today
- **THEN** the follow is undone and a snack says 今日フォローできるのは50組までです。明日またお試しください。

### Requirement: The bubble field's guide moment

While the artist bubbles are shown to a fan who follows no artist (on the device for a guest, on the account for a signed-in fan), Discovery SHALL show a guide moment once the first artist name has appeared in the bubble field: its target is the bubble field, so that the rest of the screen is dimmed and the field keeps the border and glow, without singling out any bubble and without lighting the orb, with the line 「気になるアーティストをタップしてフォローしよう！」 (EN "Tap an artist you like to follow!"). The fan's first follow, from a bubble or from a search result, SHALL end it and count as using it. It SHALL NOT appear over bubbles that show no name yet, and SHALL NOT appear to a fan who follows at least one artist.

#### Scenario: A new guest opens Discovery
- **WHEN** a guest who follows no artist opens Discovery and the first artist name appears
- **THEN** the screen is dimmed except the bubble field, and 「気になるアーティストをタップしてフォローしよう！」 is shown on the tutorial screen

#### Scenario: Follow from search
- **WHEN** that guest follows an artist from a search result
- **THEN** the moment ends and does not appear again on this device

#### Scenario: A fan who already follows
- **WHEN** a signed-in fan who follows 20 artists opens Discovery on a new device
- **THEN** the bubble field's moment does not appear

### Requirement: The swap tile's guide moment

When a signed-in fan whose onboarding is complete and who follows at least one artist opens the artist bubbles and has never switched Discovery's view on this device, Discovery SHALL show a guide moment on the swap tile with the line 「すぐに行けるライブも見てみよう！」 (EN "There are concerts you can go to soon!"). A tap on the swap tile SHALL end it and count as using it. It SHALL NOT appear to a guest, to a fan in onboarding, or to a fan who follows no artist; for that fan the bubble field's moment comes first, and this moment waits until the fan follows an artist.

#### Scenario: First visit after onboarding
- **WHEN** a signed-in fan whose onboarding is complete opens Discovery on the artist bubbles for the first time on this device
- **THEN** the screen is dimmed except the swap tile, and 「すぐに行けるライブも見てみよう！」 is shown on the tutorial screen
- **WHEN** the fan taps the swap tile
- **THEN** Discovery shows the Concerts view and the moment does not appear again on this device

#### Scenario: Fan who signed up with no follows
- **WHEN** a fan who signed up without following any artist opens Discovery on the artist bubbles
- **THEN** the bubble field's moment appears and the swap tile's moment does not
- **WHEN** the fan follows an artist and later opens Discovery on the artist bubbles again
- **THEN** the swap tile's moment appears

#### Scenario: Fan in onboarding
- **WHEN** a signed-in fan in onboarding opens Discovery
- **THEN** the swap tile's moment does not appear

#### Scenario: Fan who switched before
- **WHEN** a signed-in fan who has switched to the Concerts view on this device opens Discovery
- **THEN** the swap tile's moment does not appear

### Requirement: The Concerts view's guide moment

The first time the Concerts view shows its list, or its empty state, on a device, Discovery SHALL show a guide moment on the action menu button with the line 「遠征するときはココを変更！」 (EN "Going somewhere? Change it here!"). Opening the action menu SHALL end it and count as using it.

#### Scenario: First visit to the Concerts view
- **WHEN** a signed-in fan opens the Concerts view for the first time on this device and its list shows
- **THEN** the screen is dimmed except the action menu button, and 「遠征するときはココを変更！」 is shown on the tutorial screen
- **WHEN** the fan opens the action menu
- **THEN** the moment ends and the menu offers 「エリアと期間を変える」

#### Scenario: Empty list
- **WHEN** a signed-in fan opens the Concerts view for the first time on this device and no concert is found
- **THEN** the moment is shown with the empty state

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
