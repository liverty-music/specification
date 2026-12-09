## ADDED Requirements

### Requirement: Every Settings row shares one row layout

Every row of every card on the Settings page, with or without an icon, a value, a switch, an action or a slider, SHALL use one row layout: a 24 px leading place, the label, its supporting text and a trailing place. A row without an icon SHALL keep the leading place empty, so every label of the page starts at the same distance from the card's edge. In a row whose text is one line, the icon, the label and the trailing control SHALL be centred on one another, and the row's content SHALL sit with equal space above and below it. A description SHALL span from the label's start to the card's trailing edge, under the trailing control.

#### Scenario: Labels line up
- **WHEN** a signed-in fan views Settings with sound effects on
- **THEN** the labels of every row, including the volume row and the About rows, start at the same distance from the card's edge

#### Scenario: A switch row without a description
- **WHEN** a signed-in fan views the Push Notifications row
- **THEN** its icon, label and switch are centred on one another and the space above and below them is equal

#### Scenario: A long description
- **WHEN** a fan opens the Analytics description on a 360 px wide screen
- **THEN** the description spans to the card's trailing edge

### Requirement: Settings stays readable with larger text

With the text size at 130% on a screen 360 px wide, the Settings page SHALL NOT break a label inside a word and SHALL NOT cut off a value the fan entered or chose.

#### Scenario: Home area at larger text
- **WHEN** a fan views Settings at 130% text size
- **THEN** HOMEエリア is not split inside エリア and the phone number is shown whole

### Requirement: The fan can stop the decorative motion

Display and controls (表示と操作) SHALL offer an Animation (アニメーション) switch that turns the app's continuous decorative motion on and off: the action menu's equalizer and the Tickets screen's stage. While the fan has not chosen, the switch SHALL follow the device's reduce-motion setting: off when the device asks to reduce motion, on otherwise. The fan's choice SHALL be kept on the device and apply at once, to a guest as to a signed-in fan.

#### Scenario: Turned off
- **WHEN** the fan turns Animation off
- **THEN** the equalizer and the Tickets stage stand still at once, and still do after the app is opened again

#### Scenario: Device asks to reduce motion
- **WHEN** a fan who never touched the switch uses a device that asks to reduce motion
- **THEN** the switch is off and the equalizer stands still

#### Scenario: Chosen over the device setting
- **WHEN** a fan on a device that asks to reduce motion turns Animation on
- **THEN** the equalizer and the Tickets stage move

## MODIFIED Requirements

### Requirement: Toggle Control Layout Integrity

The system SHALL render each Settings toggle switch at a fixed control size whose visual thumb remains fully contained within the toggle track and within the enclosing card, independent of the length of any adjacent label or description in the same row. The toggle track SHALL NOT shrink below its declared size when competing for horizontal space with sibling content.

#### Scenario: Toggle paired with a long multi-line description

- **WHEN** a toggle row is rendered with a description long enough to wrap onto multiple lines
- **THEN** the toggle track SHALL retain its declared control width (it SHALL NOT collapse)
- **AND** the toggle thumb SHALL remain fully inside the track in both the ON and OFF positions
- **AND** no part of the thumb or track SHALL overflow the right edge of the enclosing card

#### Scenario: Toggle vertical alignment against multi-line content

- **WHEN** a toggle row's text column spans multiple lines
- **THEN** the toggle control SHALL align to the first line of the label it controls rather than floating to the vertical centre of the whole text block

#### Scenario: Toggle beside a single line
- **WHEN** a toggle row has no description
- **THEN** the toggle control is centred on the label

### Requirement: Expandable Toggle Description

The system SHALL allow a toggle row's descriptive text to be collapsed by default and expanded on demand, without compromising the accessibility semantics of the switch. The expand/collapse control and the switch SHALL be distinct, sibling interactive elements — the switch SHALL NOT contain another interactive control.

#### Scenario: Collapsed description with expand affordance

- **WHEN** a toggle row has a collapsible description and is in the collapsed state
- **THEN** the description SHALL NOT be rendered (the label and the expand affordance serve as the summary)
- **AND** an expand affordance (e.g. a rotating chevron) SHALL be shown next to the label's last line to indicate more content is available

#### Scenario: Expanding and collapsing the description

- **WHEN** the user activates the description's disclosure control
- **THEN** the full description SHALL be revealed and the disclosure control's `aria-expanded` state SHALL reflect "true"
- **AND** activating it again SHALL collapse the description and set `aria-expanded` to "false"
- **AND** toggling the disclosure SHALL NOT change the switch's on/off value

#### Scenario: Switch remains operable and accessibly separate

- **WHEN** a toggle row presents both a disclosure control and a switch
- **THEN** the switch SHALL expose `role="switch"` with `aria-checked` reflecting its value
- **AND** the switch SHALL be an interactive element that is a sibling of (not a descendant of) the disclosure control
- **AND** the switch's activation target SHALL be at least 24px on both axes (WCAG 2.5.8 AA), with the adjacent disclosure control providing a larger neighbouring target — the track sits aligned with the other rows' trailing controls

#### Scenario: No expand affordance when nothing to expand

- **WHEN** a toggle row has no description, or a description that fits within the collapsed length
- **THEN** no expand affordance SHALL be shown

### Requirement: Settings sections follow a fixed order

The Settings page SHALL show its sections in this order: Account (アカウント), Name on your tickets (チケットの名義), Notifications and sound (通知とサウンド), Display and controls (表示と操作), Help improve the service (サービス改善の協力), About (このアプリについて), then the Sign Out group and the Delete account group. Notifications and sound SHALL hold Push Notifications, Sound Effects and its volume; Display and controls SHALL hold My Home Area, Language, Left-handed mode and Animation. For a guest, the sign-in hero SHALL come first and the sections that need an account (Account, Name on your tickets, Sign Out, Delete account, and the Push Notifications row) SHALL NOT be shown; the remaining sections keep the same relative order.

#### Scenario: Signed-in fan sees the account first

- **WHEN** a signed-in fan opens Settings
- **THEN** the section titles read, from top to bottom, アカウント, チケットの名義, 通知とサウンド, 表示と操作, サービス改善の協力, このアプリについて
- **AND** the Sign Out group and then the Delete account group follow About

#### Scenario: Guest sees the hero, then the preferences

- **WHEN** a guest opens Settings
- **THEN** the sign-in hero comes first, followed by 通知とサウンド (Sound Effects only), 表示と操作, サービス改善の協力 and このアプリについて
- **AND** no Account, Name on your tickets, Sign Out or Delete account section is shown
