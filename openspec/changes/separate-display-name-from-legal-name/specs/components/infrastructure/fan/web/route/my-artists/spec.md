## ADDED Requirements

### Requirement: The Tier view leads to the display name

Wherever the Tier view shows the button 「この Tier 表を Share」, it SHALL show beside it a control that opens the display name sheet (global/display-name-sheet), to guests and signed-in fans alike. The control SHALL read 「画像に名前を載せる」 (EN "Put your name on the image") while there is no display name, and SHALL show the display name when there is one. After a save the tier list image SHALL be made again with the new state before the share button is enabled.

#### Scenario: Guest adds a name before sharing
- **WHEN** a guest on the Tier view taps 「画像に名前を載せる」, saves `りん` and taps 「この Tier 表を Share」
- **THEN** the device's share sheet receives a tier list image that shows `りん`

#### Scenario: Name already set
- **WHEN** a fan with the display name `りん` opens the Tier view
- **THEN** the control shows `りん`, and tapping it opens the sheet with `りん` in the field

#### Scenario: Sharing without a name
- **WHEN** a guest without a display name taps 「この Tier 表を Share」
- **THEN** the device's share sheet opens at once, and nothing asks for a name

#### Scenario: Edit mode
- **WHEN** the Tier view is in edit mode
- **THEN** the control is not shown
