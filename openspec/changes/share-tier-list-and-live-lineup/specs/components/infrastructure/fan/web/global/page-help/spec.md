## MODIFIED Requirements

### Requirement: Help seen flags cleared on onboarding reset

The system SHALL clear the per-level flags that record which hype snacks My Artists has shown when the guest's local data is reset, at sign-in and when sign-up completes, so that each hype snack appears again for the next session. Tapping [Get Started] on Welcome SHALL NOT clear them. The record of seen guide moments SHALL NOT be cleared then (guide-moment surface, "Each guide moment is shown once per device and survives sign-up").

#### Scenario: Help-seen flags cleared on fresh onboarding

- **WHEN** the guest's local data is reset at sign-in or when sign-up completes
- **THEN** the system SHALL clear the flags that record which hype snacks were shown
- **AND** tapping [Get Started] on Welcome SHALL NOT clear them

#### Scenario: Hype snack flags cleared at sign-up

- **WHEN** a signed-in fan who saw the hype snack for Away on this device signs out, signs in again and then sets an artist to Away
- **THEN** the hype snack for Away appears again

#### Scenario: Seen guide moments are kept at sign-up

- **WHEN** a guest who saw the Tier view's guide moment completes sign-up and opens the Tier view
- **THEN** the Tier view's guide moment does not appear again

### Requirement: Page-specific Help Content

The help bottom-sheet SHALL display page-specific guide content when opened. Only the active page's content SHALL be rendered. Each page's content SHALL be composed of one or more discrete sub-sections (see "Multi-section help sheet structure"), so the sheet can address multiple topics without conflating them. Help text SHALL describe the controls the page shows today, in the friend voice. Every sheet SHALL end with the 困ったときは section (see "Help ends with how to reach support"). A section whose feature has a guide moment SHALL end with a 「チュートリアル」 button that replays that moment while the moment's target is on the screen, and SHALL show no such button while it is not, as the guide-moment surface's "Help replays a guide moment" states.

#### Scenario: Discovery help content

- **WHEN** the help bottom-sheet opens on the Discovery page for a signed-in fan
- **THEN** the sheet renders four sub-sections:
  - "アーティストの探し方" / "Finding Artists" — containing the description that tapping artist bubbles follows them, the one tip that the search bar finds an artist by name (no genre tip and no picture of genre chips), the follow limit as it applies to the reader (for a signed-in fan, that the free plan follows up to 30 artists and that Settings shows the bigger plans; for a guest, that a guest follows up to 30 artists and that signing up opens the bigger plans), and, while the artist bubbles are shown, the 「チュートリアル」 button that replays the bubble field's guide moment
  - "ライブ" / "Concerts" — for a signed-in fan only — containing the description that the swap tile beside the orb opens the concerts near the chosen area within a chosen period, including artists the fan does not follow yet, and that an artist can be followed from a concert's detail, and the 「チュートリアル」 button that replays the swap tile's guide moment on the artist bubbles or the Concerts view's guide moment on the Concerts view
  - "フォロー解除" / "Unfollowing" — containing the single sentence pointing users to the My Artists page for unfollow operations
  - "困ったときは" / "If you're stuck"
- **WHEN** the help bottom-sheet opens on the Discovery page for a guest
- **THEN** the sheet renders "アーティストの探し方", "フォロー解除" and "困ったときは", and no "ライブ" section

#### Scenario: Timetable help content

- **WHEN** the help bottom-sheet opens on the Timetable page
- **THEN** the sheet renders four sub-sections:
  - "ステージレーンの読み方" / "Reading the Stage Lanes" — containing the description that followed artists' concerts are shown by distance, and the explanation list of the three stage lanes: HOME, NEAR, and AWAY
  - "ライブ詳細を見る" / "Viewing Concert Details" — containing the tip that tapping a concert card opens the concert detail
  - "タイムテーブルを共有" / "Sharing Your Timetable" — for a signed-in fan only — containing the description that the share action makes festival-style images of the concerts the fan has marked, and that a concert is marked by setting its ticket status in the concert detail
  - "困ったときは" / "If you're stuck"
- **AND** the HOME, NEAR and AWAY labels use the home, near and away stage colors
- **WHEN** the help bottom-sheet opens on the Timetable page for a guest
- **THEN** the sheet renders "ステージレーンの読み方", "ライブ詳細を見る" and "困ったときは", and no "タイムテーブルを共有" section

#### Scenario: My Artists help content

- **WHEN** the help bottom-sheet opens on the My Artists page
- **THEN** the sheet renders four sub-sections, on every device:
  - "Hype（熱量） について" / "About Hype" — containing:
    - The description sentence: JA `Hype（熱量）で通知の範囲が変わります。` / EN `Hype controls how far away you get notified.` (the dots on each row explain themselves; the help does not describe them)
    - The tier table (see "Hype tier table is a 3-column grid") explaining the four hype tier values: `Watch / 通知なし` · `Home / HOMEエリアのライブを通知` · `Nearby / 近くのライブも通知` · `Away / 全てのライブを通知`
    - A practical tip: JA `遠征してでも見たいアーティストは Away に設定してみましょう！` / EN `Set artists you'd travel for to Away to never miss them!`
  - "Tier 表をシェア" / "Sharing Your Tier List" — containing the description that the swap tile at the bottom switches between the list and the Tier view, that moving an artist between AWAY, NEARBY and HOME in the Tier view changes its Hype, that 「画像に載せない」 keeps an artist off the image without changing its Hype, and that 「この Tier 表を Share」 under the Tier view's rows shares the tier list image; while the Tier view shows an artist under NEARBY or HOME, the 「チュートリアル」 button that replays the Tier view's guide moment
  - "フォロー解除" / "Unfollowing" — containing the sentence that the followed artists count against the follow limit (for a signed-in fan, the plan's limit, with Settings showing the bigger plans; for a guest, 30 artists, with signing up opening the bigger plans), and: JA `画面下中央のアクションメニューで「編集」を選ぶと、各行に削除ボタンが表示され、フォローを解除できます。` / EN `Choose Edit in the action menu at the bottom centre to show a remove button on each row and unfollow artists.`
  - "困ったときは" / "If you're stuck"
- **AND** the help text does not mention a slider, a header Edit control, a long-press gesture, or a menu at the bottom right (the action menu is centred in the bottom navigation bar)

#### Scenario: Replay from Discovery help

- **WHEN** a fan who follows 10 artists opens Discovery help on the artist bubbles and presses 「チュートリアル」 in "アーティストの探し方"
- **THEN** help closes and the bubble field's guide moment appears
