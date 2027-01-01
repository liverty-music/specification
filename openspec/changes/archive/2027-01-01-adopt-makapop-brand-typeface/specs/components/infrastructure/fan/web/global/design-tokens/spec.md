# Spec Delta

## ADDED Requirements

### Requirement: Names and invitations use the brand typeface

The brand typeface SHALL be 851マカポップ. It SHALL set the names of events and artists in large text, and the words that invite or celebrate, as the scenario "Texts in the brand typeface" lists them, in Japanese and in Latin letters and digits alike. An artist name on a Timetable card or in the tier list, and the print on a ticket, SHALL NOT use it.

#### Scenario: Texts in the brand typeface

- **WHEN** one of these texts is shown
- **THEN** it is drawn in 851マカポップ:

| text | style |
|---|---|
| event title, where its style is title-large or larger | the style its screen gives it |
| artist name, where its style is title-large or larger | the style its screen gives it; title-large on the concert sheet |
| hero title of Welcome | headline-large |
| lines that introduce the sections of Welcome | headline-small |
| message of a celebration | display-small |
| title of a prompt card | title-large |
| hook of a small quest ticket | sized to the ticket's width |
| hook of an opened quest ticket | sized to the ticket's width, 22 px or larger |
| message of a quest ticket whose Quest is done | 25 px |

#### Scenario: Event title and artist on the concert sheet

- **WHEN** the concert sheet of 羊文学 "Hall Tour 2027" is opened
- **THEN** the title and the artist's name are both drawn in 851マカポップ, the title at 24 px and the name at 22 px

#### Scenario: Latin artist name

- **WHEN** the concert sheet of ONE OK ROCK is opened
- **THEN** the artist's name is drawn in 851マカポップ

#### Scenario: Event title in small text

- **WHEN** the checkout repeats the event title in the title-medium style
- **THEN** it is drawn in Noto Sans JP

#### Scenario: Quest ticket

- **WHEN** a quest ticket is shown in the Timetable and then opened
- **THEN** its hook is drawn in 851マカポップ in both, and its text and buttons in Noto Sans JP

### Requirement: The brand typeface is set at 22 px or larger

Text in the brand typeface SHALL be at least 22 px, because its thin strokes are hard to read below that. The one exception is the hook of a small quest ticket, whose lines are sized to the ticket's width. Each line SHALL fit that width in the typeface it is drawn in.

#### Scenario: Smallest brand text on a screen

- **WHEN** My Artists shows a prompt card
- **THEN** its title is 22 px

#### Scenario: Quest ticket without the brand typeface

- **WHEN** the brand typeface cannot be fetched and a quest ticket is shown
- **THEN** its hook is drawn in Noto Sans JP, and no line passes the ticket's edge

### Requirement: The logo typeface

Righteous, the typeface of the Liverty Music logo, SHALL set the app's name where it stands as the logo, the lane names HOME, NEAR and AWAY, artist names on Timetable cards, and the print on tickets that names no typeface of its own. Characters Righteous does not have SHALL be drawn in Noto Sans JP. No other text SHALL use it.

#### Scenario: Artist names on Timetable cards

- **WHEN** the Timetable shows a card of Vaundy and a card of 羊文学
- **THEN** Vaundy is drawn in Righteous and 羊文学 in Noto Sans JP

#### Scenario: Lane names

- **WHEN** the Timetable is shown
- **THEN** HOME, NEAR and AWAY are drawn in Righteous

### Requirement: The brand typeface never holds text back

Text in the brand typeface SHALL be readable at once in Noto Sans JP or the device's Japanese font, and SHALL change to the brand typeface when it arrives. Loading it SHALL NOT delay the first render. A character the brand typeface does not draw SHALL be drawn in Noto Sans JP, never left blank. Installing the app's offline files SHALL NOT download the brand typeface.

#### Scenario: Slow connection

- **WHEN** the concert sheet opens and the brand typeface has not arrived
- **THEN** the event title is readable in the fallback typeface, and changes to 851マカポップ when the font arrives

#### Scenario: First visit to Welcome

- **WHEN** a visitor opens Welcome for the first time and the opening fills the viewport
- **THEN** the font file with the hero title's characters is requested then, before the visitor scrolls to the title

#### Scenario: A character the typeface does not draw

- **WHEN** an event title reads 「TOUR 2027 – 春 –」
- **THEN** the dashes are drawn in Noto Sans JP and the other characters in 851マカポップ

#### Scenario: Offline files

- **WHEN** the service worker installs the app's offline files
- **THEN** no file of the brand typeface is among them

## MODIFIED Requirements

### Requirement: State and motion tokens are shared with the organizer console

The state-layer opacities, easing curves, durations, type styles, elevation levels, focus ring size and minimum touch target SHALL be defined once and used by both the fan app and the organizer console. Noto Sans JP, which every type style uses, and the breakpoints are also the same in both. Colors and shapes are not shared: each app keeps its own values under the same role names. The brand and logo typefaces belong to the fan app.

#### Scenario: One edit applies to both apps

- **WHEN** the hover opacity is changed in the shared definition
- **THEN** the fan app and the organizer console both use the new value, with no other edit

#### Scenario: Colors stay per app

- **WHEN** the organizer console renders its light `surface`
- **THEN** the fan app's dark navy `surface` is unchanged

### Requirement: Fan app typefaces

Every type style SHALL use Noto Sans JP, display and headline styles included. A text uses another typeface only where "Names and invitations use the brand typeface", "The logo typeface" or the spec of its own surface says so, or in the print and drawing of a virtual ticket or a quest ticket: what a text is decides its typeface, not its size. If a font cannot be loaded, text SHALL show in the device's Japanese system font. Weights a typeface does not have SHALL NOT be synthesized.

#### Scenario: Japanese text looks the same on every device

- **WHEN** the same screen with Japanese text is opened on an iPhone and on an Android phone with network access
- **THEN** the Japanese body text is drawn in Noto Sans JP on both

#### Scenario: Japanese in a headline

- **WHEN** a screen title in the headline-small style reads 「Liverty 公演の詳細 2026」
- **THEN** all its characters, Latin letters and digits included, are drawn in Noto Sans JP

#### Scenario: Confirm dialog and event title of the same size

- **WHEN** the heading 「サインアウトしますか？」 and an event title are both in the headline-small style
- **THEN** the heading is drawn in Noto Sans JP and the event title in 851マカポップ

#### Scenario: Offline

- **WHEN** the app opens with no network access and the font is not cached
- **THEN** text shows in the device's Japanese system font and the layout is usable

### Requirement: Japanese text is set for reading

All text in the fan app SHALL be set with the proportional widths its typeface has for Japanese characters and punctuation, SHALL put a small space between Japanese and Latin letters or digits where the browser can, except in the hook of a quest ticket, SHALL apply strict Japanese line-break rules, and SHALL break Japanese lines between phrases rather than inside a word where the browser can. Headings SHALL balance their lines. Text set in a type style SHALL keep these settings.

#### Scenario: Mixed Japanese and Latin text

- **WHEN** a line reads 「Zepp Tokyo公演」 in a browser that can space mixed text
- **THEN** a space narrower than a full space appears between "Tokyo" and "公演"

#### Scenario: A phrase is not split

- **WHEN** a Japanese sentence wraps in a browser that can break between phrases
- **THEN** the line ends between two phrases, not inside one

#### Scenario: Small kana at the start of a line

- **WHEN** a line would start with a small kana such as 「ッ」 or a prolonged sound mark
- **THEN** the break moves so the line does not start with it

#### Scenario: Text in a type style

- **WHEN** a line is set in one of the Material 3 type styles
- **THEN** its Japanese characters and punctuation keep their proportional widths

#### Scenario: Hook of a quest ticket with Latin letters or digits

- **WHEN** a line of the hook reads 「Tier表を」
- **THEN** no space is added between "Tier" and "表", and the line fits the ticket's width
