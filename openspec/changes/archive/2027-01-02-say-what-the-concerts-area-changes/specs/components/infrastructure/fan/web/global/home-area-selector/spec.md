## MODIFIED Requirements

### Requirement: The home area is called HOMEエリア

Every screen of the fan app SHALL call the home area `HOMEエリア` in Japanese. Where Settings offers the choices, they SHALL be titled `HOMEエリアを選択` and say, in the app's friend voice, what the area is for. The Concerts view's choices do not set the home area and have their own words (Discovery's "The area choices of the Concerts view say that the home area stays").

#### Scenario: The words over the choices

- **WHEN** the area choices are shown in Settings in Japanese
- **THEN** the title reads `HOMEエリアを選択` and the line under it reads `住んでるエリアを教えてね！近くのライブを HOME に並べるよ`

#### Scenario: One name for the home area

- **WHEN** any fan screen names the home area (the choices' title, Settings, help, the hype snack, a save failure)
- **THEN** it calls it `HOMEエリア` in Japanese, and never `ホームエリア` or `居住エリア`
