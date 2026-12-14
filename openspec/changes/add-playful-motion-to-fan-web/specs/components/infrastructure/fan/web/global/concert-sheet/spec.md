## ADDED Requirements

### Requirement: The concert sheet opens full screen from its card

The concert sheet SHALL be a full-screen bottom sheet (bottom-sheet "A sheet may cover the whole screen"), wherever it opens: from a concert card on the Timetable, on Discovery's Concerts view or on Welcome's demo timetable, or from a link. It SHALL have a top bar with a close button (accessible name 「閉じる」 / "Close"). When it opens from a card on screen, it SHALL open through a Material 3 container transform: the card's box grows into the screen within 500 ms while the card's content fades out and the sheet's content fades in, with no frame in which both are fully opaque, and the card's place SHALL stay empty while the sheet is open. Closing SHALL shrink the sheet back into its card within 400 ms when the card is on screen, and otherwise close it as a full-screen sheet closes. Under reduced motion the sheet SHALL open and close through a fade of 100 ms or less, without growing or shrinking.

#### Scenario: Container transform from a Timetable card
- **WHEN** a fan taps a concert card on the Timetable
- **THEN** the sheet's box starts at the card's box and fills the screen within 500 ms
- **AND** the card's content fades out while the sheet's content fades in, and the two are never both fully opaque

#### Scenario: Container transform from the Concerts view
- **WHEN** a fan taps a concert card on Discovery's Concerts view
- **THEN** the sheet grows from that card in the same way

#### Scenario: Container transform on Welcome
- **WHEN** a visitor taps a concert card in Welcome's demo timetable
- **THEN** the sheet grows from that card in the same way

#### Scenario: Closing back into the card
- **WHEN** the fan presses the close button while the card is on screen
- **THEN** the sheet shrinks back into the card within 400 ms and the card shows again

#### Scenario: Opened from a link
- **WHEN** the sheet opens from a link to a concert and no card for it is on screen
- **THEN** it rises as a full-screen sheet, and closing it does not shrink it into a card

#### Scenario: Reduced motion
- **WHEN** the fan has asked for reduced motion and taps a card
- **THEN** the sheet appears through a fade of 100 ms or less, without growing from the card
