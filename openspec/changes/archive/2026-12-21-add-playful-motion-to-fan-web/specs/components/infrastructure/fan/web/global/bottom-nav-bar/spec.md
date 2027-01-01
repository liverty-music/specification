## ADDED Requirements

### Requirement: The selected tab's icon hops and fills

When the fan selects a navigation tab, its icon SHALL change from its outlined form to its filled form and SHALL hop up by about 4 px and settle, with Material 3's fast spatial spring (350 ms), overshooting slightly; the tab SHALL NOT change its size. An unselected tab SHALL show the outlined form. Opening the app or moving between screens without the fan selecting the tab SHALL show the filled icon without the hop. Under reduced motion the icon SHALL change form without moving.

#### Scenario: Selecting My Artists
- **WHEN** the fan taps the My Artists tab while the Timetable is shown
- **THEN** the My Artists icon fills and hops once, and the Timetable icon returns to its outlined form

#### Scenario: Opening the app
- **WHEN** the app opens on the Timetable
- **THEN** the Timetable icon is filled and does not hop

#### Scenario: Reduced motion
- **WHEN** the fan selects a tab while `prefers-reduced-motion: reduce` is active
- **THEN** the icon fills without moving
