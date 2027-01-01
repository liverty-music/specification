# Home Area Selector

## Purpose

Provides the shared control in which a fan or guest chooses an area. The Timetable's home-area prompt and Settings save the choice as the home area; Discovery's Concerts view uses it as the area of that view and leaves the home area as it is.

## Requirements

### Requirement: A person without a home is asked on the Timetable

Every time the Timetable is opened by a person who has no home area (on the device for a guest, on the account for a signed-in fan), the home-area prompt SHALL open once the screen is shown. The home-area prompt SHALL teach in place what the home area does instead of asking out of context. The prompt SHALL count as an open interruption for guide moments and the celebration (global/guide-moment "One guide moment at a time, never over another interruption", global/celebration-overlay).

#### Scenario: New account without a home opens the Timetable

- **WHEN** a fan whose account was created without a home opens the Timetable
- **THEN** the home-area prompt opens and cannot be closed until an area is selected
- **AND** selecting 東京都 closes it and saves home JP-13 to the account

#### Scenario: Sheet left without a choice

- **WHEN** a signed-in fan closes the app while the home-area prompt is open, and later opens the Timetable
- **THEN** the home-area prompt opens again

### Requirement: No other screen opens the prompt for a missing home

No other screen SHALL open the home-area prompt because the home is missing: My Artists does not need the home to set a hype level. Discovery's Concerts view, which only signed-in fans see, offers the home area choices for its area when the fan has no home area and the device keeps no override (Discovery's "Signed-in fan without a home area"); there the choice is kept as the view's area override, not as a home.

#### Scenario: Signed-in fan without a home opens My Artists

- **WHEN** a signed-in fan whose account has no home opens My Artists, on either view
- **THEN** no home-area prompt opens

#### Scenario: My Artists with no follows

- **WHEN** a guest without a home area and with no followed artist opens My Artists
- **THEN** the empty state is shown and no home-area prompt opens

#### Scenario: Concert page does not ask

- **WHEN** a signed-in fan without a home opens a Concert page, Discovery or Settings
- **THEN** no home-area prompt opens

### Requirement: The home-area prompt lights the Timetable's HOME column

The home-area prompt is a tutorial screen (global/guide-moment "Every guide is a tutorial screen that never blocks"): its lit target is the Timetable's HOME column, which SHALL show empty cards where concerts will line up, its line is 「あなたの HOME を選択してね。HOMEで開催されるライブがここに並ぶよ！」 (the English locale SHALL show an equivalent line), and the home area choices SHALL be at the bottom of the screen, over its full width. Neither the line nor the choices SHALL cover the HOME column.

#### Scenario: The prompt does not hide what it explains

- **WHEN** the prompt is shown on the Timetable on a 375 px wide screen
- **THEN** no part of the line or the choices lies over the HOME column

### Requirement: The home-area prompt is a dialog that only selecting an area closes

The home-area prompt SHALL be announced to assistive technology as a dialog named by its line, and SHALL keep focus inside it while it is open. The prompt SHALL close only when an area is selected, for a signed-in fan and for a guest, in onboarding or after it: it SHALL offer no 「あとで」, and tapping the dimmed area or pressing ESC SHALL NOT close it.

#### Scenario: Guest after onboarding cannot close the prompt

- **WHEN** a guest who finished onboarding without a home opens the Timetable
- **THEN** the home-area prompt opens with no 「あとで」, and it stays until an area is selected

### Requirement: The area selected in the prompt becomes the home

The area selected in the home-area prompt SHALL become the person's home: on the device for a guest, on the account for a signed-in fan. Once the concerts are read for the new home, the concert cards SHALL enter their columns with a short animation; with a reduced-motion preference they SHALL appear without movement.

#### Scenario: A guest reaches the Timetable without a home

- **WHEN** a guest in onboarding who follows 5 artists opens the Timetable without a home area
- **THEN** the screen is dimmed except the HOME column, which shows empty cards, 「あなたの HOME を選択してね。HOMEで開催されるライブがここに並ぶよ！」 is shown, and the area choices are at the bottom of the screen
- **AND** tapping the dimmed area or pressing ESC leaves the prompt open
- **WHEN** the guest selects 東京都
- **THEN** the prompt closes, JP-13 is kept on the device as the guest's home, and the concert cards enter their columns

### Requirement: A home area is chosen in two steps

Wherever the fan app asks for an area (the home-area prompt, Settings and the Concerts view), it SHALL offer the same choices: first the major cities 東京, 大阪, 名古屋, 福岡, 札幌 and 仙台, and the eight regions; a region then opens its prefectures. A city or a prefecture is chosen with one tap. The area in use SHALL be marked and announced as current.

#### Scenario: The first step

- **WHEN** the area choices are shown
- **THEN** the six cities and the regions Hokkaido, Tohoku, Kanto, Chubu, Kinki, Chugoku, Shikoku and Kyushu are offered

#### Scenario: A city is chosen at once

- **WHEN** the fan taps a city
- **THEN** its prefecture is the chosen area, with no second step

#### Scenario: A region opens its prefectures

- **WHEN** the fan taps a region
- **THEN** its prefectures are offered, with a way back to the regions that shows both an icon and words

#### Scenario: A prefecture is chosen

- **WHEN** the fan taps a prefecture
- **THEN** it is the chosen area

#### Scenario: The area in use is marked

- **WHEN** the choices are shown and an area is in use
- **THEN** its city or prefecture is marked as the current one, and nothing is marked when no area is in use

### Requirement: The home area is called HOMEエリア

Every screen of the fan app SHALL call the home area `HOMEエリア` in Japanese. Where Settings offers the choices, they SHALL be titled `HOMEエリアを選択` and say, in the app's friend voice, what the area is for. The Concerts view's choices do not set the home area and have their own words (Discovery's "The area choices of the Concerts view say that the home area stays").

#### Scenario: The words over the choices

- **WHEN** the area choices are shown in Settings in Japanese
- **THEN** the title reads `HOMEエリアを選択` and the line under it reads `住んでるエリアを教えてね！近くのライブを HOME に並べるよ`

#### Scenario: One name for the home area

- **WHEN** any fan screen names the home area (the choices' title, Settings, help, the hype snack, a save failure)
- **THEN** it calls it `HOMEエリア` in Japanese, and never `ホームエリア` or `居住エリア`
