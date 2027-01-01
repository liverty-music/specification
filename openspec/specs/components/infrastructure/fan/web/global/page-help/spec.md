# Page Help

## Purpose

Provides page-specific help on the Discovery, Timetable and My Artists pages: a bottom sheet the fan opens from the help item of the action menu whenever they want it. Help never opens on its own; the guide moments point to one feature at the moment it is needed, and the help sheet offers 「チュートリアル」 to show a page's moment again.

## Requirements

### Requirement: Persistent Help Icon in Onboarding Pages

The system SHALL make page-specific help reachable at all times on the Discovery,
Timetable, and My Artists pages, for all users regardless of onboarding state, via a
help item in the action menu (see the `fab-action-launcher` capability). The
page header SHALL NOT host a separate `?` help trigger button; help is contributed as
a launcher item on these pages. Help SHALL open only when the fan chooses that
item, never on its own. Guide moments (the guide-moment surface)
point fans to features.

#### Scenario: Help icon is always visible

- **WHEN** the user is on the Discovery, Timetable, or My Artists page
- **THEN** a help item SHALL be present in the action menu
- **AND** the item SHALL render an icon together with a text label ("ヘルプ")
- **AND** activating it SHALL open that page's help bottom-sheet

#### Scenario: No `?` trigger in the page header

- **WHEN** the Discovery, Timetable, or My Artists page header is rendered
- **THEN** the header SHALL NOT contain a `?` help trigger button
- **AND** help SHALL be reachable via the action menu

#### Scenario: Help never opens on its own

- **WHEN** a guest in onboarding opens Discovery or My Artists for the first time
- **THEN** the help bottom-sheet does not open until the guest chooses the help item

#### Scenario: Pages without page-specific help contribute no help item

- **WHEN** the user is on a page that has no page-specific help content (e.g. settings)
- **THEN** no help item SHALL be contributed to the launcher for that page

### Requirement: Page-specific Help Content

The help bottom-sheet SHALL display page-specific guide content when opened. Only the active page's content SHALL be rendered. Each page's content SHALL be composed of one or more discrete sub-sections (see "Multi-section help sheet structure"), so the sheet can address multiple topics without conflating them. Help text SHALL describe the controls the page shows today, in the friend voice. Every sheet SHALL end with the 困ったときは section, which tells the fan how to reach support. A section whose feature has a guide moment SHALL end with a 「チュートリアル」 button that replays that moment while the moment's target is on the screen, and SHALL show no such button while it is not, as the guide-moment surface's "Help replays a guide moment" states.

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
  - "Tier 表をシェア" / "Sharing Your Tier List" — containing the description that the swap tile at the bottom switches between the list and the Tier view, that choosing Edit in the action menu on the Tier view lets the fan move artists, by dragging a card or tapping it and then a row, and that Done ends it, that moving an artist between AWAY, NEARBY and HOME changes its Hype, that 「画像に載せない」 keeps an artist off the image without changing its Hype, and that 「この Tier 表を Share」 under the Tier view's rows shares the tier list image; while the Tier view shows an artist under NEARBY or HOME, the 「チュートリアル」 button that replays the Tier view's guide moment
  - "フォロー解除" / "Unfollowing" — containing the sentence that the followed artists count against the follow limit (for a signed-in fan, the plan's limit, with Settings showing the bigger plans; for a guest, 30 artists, with signing up opening the bigger plans), and: JA `リスト表示で画面下中央のアクションメニューから「編集」を選ぶと、各行に削除ボタンが表示され、フォローを解除できます。` / EN `On the list, choose Edit in the action menu at the bottom centre to show a remove button on each row and unfollow artists.`
  - "困ったときは" / "If you're stuck"
- **AND** the help text does not mention a slider, a header Edit control, a long-press gesture, or a menu at the bottom right (the action menu is centred in the bottom navigation bar)

#### Scenario: Replay from Discovery help

- **WHEN** a fan who follows 10 artists opens Discovery help on the artist bubbles and presses 「チュートリアル」 in "アーティストの探し方"
- **THEN** help closes and the bubble field's guide moment appears

### Requirement: Multi-section help sheet structure

Each page-help sheet (Discovery, Timetable, My Artists) SHALL be composed of one or more `<section>` blocks, each prefixed by a section-title row consisting of an info icon and a heading. The bottom-sheet itself SHALL carry the accessible name via its `aria-label`; the sheet SHALL NOT use a single per-sheet top-level `<h2>` heading.

#### Scenario: Section title structure

- **WHEN** the help sheet renders for any of the three pages
- **THEN** each sub-section SHALL begin with a `<header>` row containing:
  - An icon (`<svg-icon name="info">` or equivalent visual marker)
  - A heading element of level `<h3>` with CSS class `help-section-title`
  - A bottom border (visual divider) separating the heading from the section body
- **AND** the heading element SHALL be the section's accessible name (no separate `aria-labelledby` indirection needed if the heading is the direct child of the section)

#### Scenario: No sheet-level heading

- **WHEN** the help sheet renders
- **THEN** the sheet SHALL NOT contain an `<h2>` heading representing the sheet as a whole
- **AND** the sheet's accessible name SHALL be provided exclusively by the bottom-sheet's `aria-label` attribute
- **AND** the legacy `.page-help-title` CSS class SHALL NOT appear in the rendered DOM

#### Scenario: Multiple sub-sections render in document order

- **WHEN** a help sheet contains more than one sub-section
- **THEN** the sub-sections SHALL render in document order (top-to-bottom)
- **AND** each sub-section's section-title row SHALL maintain visual consistency with the others (same icon size, same heading typography, same divider treatment)

### Requirement: Hype tier table is a 3-column grid

The My Artists help sheet's hype tier explanation SHALL render as a list of four rows laid out on one shared 3-column grid, where:
- Column 1 is sized to its widest cell and contains the tier icon (`👀`, `🔥`, `🔥🔥`, `🔥🔥🔥`), centered.
- Column 2 is sized to its widest cell and contains the invariant English tier label (`Watch`, `Home`, `Nearby`, `Away`), start-aligned.
- Column 3 takes the remaining width and contains the notification-scope description sentence, start-aligned.

#### Scenario: Column alignment

- **WHEN** the My Artists help sheet renders the hype tier explanation
- **THEN** the four rows share three vertical column edges (icon-column right edge, label-column right edge, description-column left edge are each aligned across all rows)
- **AND** the label-column left edge is aligned across all four rows regardless of icon width (`👀` is narrower than `🔥🔥🔥`)
- **AND** the description-column left edge is aligned across all four rows regardless of label width (`Home` is narrower than `Nearby`)

#### Scenario: Tier content per row

- **WHEN** the help sheet renders the hype tier grid
- **THEN** the four rows are (in order, top-to-bottom):
  - `👀` · `Watch` · "通知なし" (JA) / "No notifications" (EN)
  - `🔥` · `Home` · "HOMEエリアのライブを通知" (JA) / "Notify for home-area concerts" (EN)
  - `🔥🔥` · `Nearby` · "近くのライブも通知" (JA) / "Notify for nearby concerts too" (EN)
  - `🔥🔥🔥` · `Away` · "全てのライブを通知" (JA) / "Notify for every concert" (EN)
- **AND** the tier labels in column 2 are the invariant English forms regardless of locale
- **AND** the Away description does not contain the word `全国`

### Requirement: The hype tier icons for assistive technology

In the My Artists help sheet's hype tier explanation the eyes SHALL be hidden from assistive technology, and each set of flames SHALL be an image named with its count.

#### Scenario: Semantic markup

- **WHEN** a screen reader reads the hype tier grid
- **THEN** it reads a list of four items, each item giving the tier label and its description
- **AND** it does not read the Watch tier's eyes, and reads each set of flames as its count ("The flame count is read out")

### Requirement: Help sheet visual readability

The help bottom-sheet SHALL use design tokens that ensure clear visual distinction from the app surface.

#### Scenario: Sheet background, title font, and muted text rendering

- **WHEN** the help bottom-sheet is displayed
- **THEN** the sheet background SHALL use the `surface-container-high` color role so the sheet is visually elevated above the page surface
- **AND** help section titles SHALL use a headline style, so they are in the brand typeface
- **AND** secondary text (notes, tips) SHALL use the `on-surface-variant` color role instead of reduced opacity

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

### Requirement: The flame count is read out

In the hype tier table of the My Artists help, each tier's flames SHALL be an image named with how many flames there are (for example "炎 2 つ" in Japanese and "2 flames" in English), because the count ranks the tier. The eyes of the Watch tier add nothing to its label and SHALL stay hidden from assistive technology.

#### Scenario: The flame count is read out

- **WHEN** a screen reader reads the hype tier table
- **THEN** the Home, Nearby and Away rows' icons are read as one, two and three flames
