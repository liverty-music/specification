# Spec Delta

## MODIFIED Requirements

### Requirement: Text styles are not set per screen

Body text SHALL use the body-large style unless a screen gives it another type style. A heading's look SHALL come from the type style it is given, independently of its heading level, and a screen SHALL NOT define a look of its own for text. Exceptions: an artist name on a timetable card, which is sized to its lane; the texts of Welcome's stories, sized to the screen; and the labels of the navigation bar below 360 px, which take the label-small size without its tracking (`bottom-nav-bar`).

#### Scenario: Same role, same look

- **WHEN** the step titles of the checkout, lottery entry and resale entry screens are compared
- **THEN** they use the same type style

#### Scenario: Heading level does not decide the look

- **WHEN** a sheet heading is an `h2` and a page section heading in the same style is an `h3`
- **THEN** the two look the same

### Requirement: Names and invitations use the brand typeface

The brand typeface SHALL be 851マカポップ. It SHALL set the names of events and artists in large text, and the words that invite or celebrate, as the scenario "Texts in the brand typeface" lists them, in Japanese and in Latin letters and digits alike. An artist name on a Timetable card or in the tier list, and the print on a ticket, SHALL NOT use it.

#### Scenario: Texts in the brand typeface

- **WHEN** one of these texts is shown
- **THEN** it is drawn in 851マカポップ:

| text | style |
|---|---|
| event title, where its style is title-large or larger | the style its screen gives it |
| artist name, where its style is title-large or larger | the style its screen gives it; title-large on the concert sheet |
| hero title of Welcome | sized to the screen, 40 px on a 390 px wide one |
| 「パトロールはもう終わり」 on Welcome | sized to the screen, 48 px on a 390 px wide one |
| 「アーティストをフォローするだけで」 on Welcome | sized to the screen, 40 px on a 390 px wide one |
| words on the two tapes of Welcome | sized to the screen |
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

### Requirement: The brand typeface never holds text back

Text in the brand typeface SHALL be readable at once in Noto Sans JP or the device's Japanese font, and SHALL change to the brand typeface when it arrives. Loading it SHALL NOT delay the first render. A character the brand typeface does not draw SHALL be drawn in Noto Sans JP, never left blank. Installing the app's offline files SHALL NOT download the brand typeface.

#### Scenario: Slow connection

- **WHEN** the concert sheet opens and the brand typeface has not arrived
- **THEN** the event title is readable in the fallback typeface, and changes to 851マカポップ when the font arrives

#### Scenario: First visit to Welcome

- **WHEN** a visitor opens Welcome for the first time and the opening fills the viewport
- **THEN** the font file with the characters of Screen 1's story is requested then, before the visitor scrolls to it

#### Scenario: A character the typeface does not draw

- **WHEN** an event title reads 「TOUR 2027 – 春 –」
- **THEN** the dashes are drawn in Noto Sans JP and the other characters in 851マカポップ

#### Scenario: Offline files

- **WHEN** the service worker installs the app's offline files
- **THEN** no file of the brand typeface is among them
