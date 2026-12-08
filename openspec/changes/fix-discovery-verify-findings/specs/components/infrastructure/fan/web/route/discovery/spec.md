## MODIFIED Requirements

### Requirement: Similar Artist Chain Reaction
The system SHALL generate new artist recommendations dynamically using the backend ArtistService.ListSimilar RPC with a limit parameter. Tapping an artist bubble SHALL follow the artist; the follow shows at once and does not wait for the server. New bubbles SHALL be added to the bubble field under the field's capacity and deduplication rules.

#### Scenario: Similar artist bubble spawning
- **WHEN** a user taps an artist bubble
- **THEN** the system SHALL call the backend `ArtistService.ListSimilar` RPC with the selected artist's ID and `limit=30`
- **AND** the system SHALL deduplicate the results (excluding seen and followed artists)
- **AND** the system SHALL put the results first in the bubble field, so they are shown at once; the shown bubbles they push past the number the field shows SHALL fade out and wait in the field behind them, and members past 50 SHALL leave the field from its end
- **AND** the bubbles pushed out SHALL start fading out as the new bubbles spawn, so the new bubbles do not wait for the fade
- **AND** new bubbles representing similar artists SHALL spawn from the original bubble's position
- **AND** the new bubbles SHALL appear with a "pop" emergence animation
- **AND** the new bubbles SHALL integrate into the physics-based layout

#### Scenario: Follow RPC called on bubble tap
- **WHEN** a user taps an artist bubble
- **THEN** the artist SHALL show as followed at once, before any server answer
- **AND** for a guest the follow SHALL be kept on the device and no request SHALL be sent for the follow itself
- **AND** for a signed-in fan the follow SHALL be sent to the server, and if it fails the follow SHALL be undone and the artist's bubble SHALL return to the field

#### Scenario: Similar artist spawning after search follow
- **WHEN** a user follows an artist from the search results and the absorption animation starts
- **THEN** the system SHALL request the similar artists as a direct bubble tap does, while the absorption plays
- **AND** when they arrive, the new similar artist bubbles SHALL spawn from the horizontal centre of the canvas, 17% of the canvas height from its top

#### Scenario: Similar artists push the oldest shown bubbles out of sight
- **WHEN** the field shows 30 bubbles and holds 45 members, and a tap brings 10 new similar artists
- **THEN** the 10 new artists are shown, spawning from the tapped bubble's position
- **AND** the 10 shown bubbles that entered the field earliest fade out and stay in the field behind the shown ones
- **AND** the field holds 50 members, the last 5 having left it

### Requirement: Onboarding progress in the page header
While the fan is onboarding, the Discovery screen SHALL show, at the trailing end of the page header, how close the fan's timetable is to ready, so that it takes no height from the bubble field. Its value SHALL be (followed artists without a found concert) / 5 + (followed artists with a found concert) / 3, capped at 1, where a concert is found for an artist when the catalog lookup after its follow returns at least one concert. Below 1 it SHALL show a ring filled to the value in the same gradient the onboarding progress bar used, the text 「完成まで」 and the value in percent; the ring SHALL move to a new value with a short animation (none with a reduced-motion preference). At 1 it SHALL become a link labelled 「完成しました！」 that opens the Timetable, with an icon of the finished timetable that invites the tap in place of an arrow; its accessible name also says where it leads (「タイムテーブルを見る」). It SHALL expose its value to assistive technology as a progress value from 0 to 100 percent, labelled 「タイムテーブル完成まで」. It SHALL be shown only on Discovery's artist bubbles: hidden in search mode and on the Concerts view, and not shown once onboarding is complete. When the notification bell also shows in the header, the progress SHALL sit before the bell.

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
