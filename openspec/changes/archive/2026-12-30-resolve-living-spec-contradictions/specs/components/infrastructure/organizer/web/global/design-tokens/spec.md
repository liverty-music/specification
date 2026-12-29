## MODIFIED Requirements

### Requirement: A fixed type scale in Noto Sans JP

Text SHALL use the fixed Material 3 type styles shared with the fan app, which do not grow or shrink with the window: body-medium (14 px) by default, label-large for buttons and tabs, and headline-small (24 px) for page titles, on the line heights of "Japanese text takes the medium language height". Every type style SHALL use Noto Sans JP, the fan app's text typeface, so that the console looks the same on every device.

#### Scenario: Same size on PC and phone

- **WHEN** the same event page is opened on a 1440 px wide PC window and on a 390 px wide phone
- **THEN** the body text is 14 px and the page title is 24 px on both

#### Scenario: Same typeface on Windows and on a Mac

- **WHEN** the same console screen is opened on a Windows PC and on a Mac with network access
- **THEN** its Japanese and Latin text is drawn in Noto Sans JP on both, including page titles
