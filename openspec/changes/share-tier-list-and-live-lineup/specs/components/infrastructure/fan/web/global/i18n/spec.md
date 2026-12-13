## MODIFIED Requirements

### Requirement: Display localized admin-area names

The frontend SHALL convert ISO 3166-2 codes to human-readable names for display, using the browser's locale for language selection, and SHALL NOT show a raw code anywhere. A Japanese prefecture code SHALL show the prefecture's name. A code of another country SHALL show that country's name in the display language, taken from the code's two-letter country part, because the app has no names for other countries' subdivisions.

#### Scenario: Display admin_area in venue detail

- **WHEN** a venue's `admin_area` ISO 3166-2 code is displayed to the user
- **THEN** the frontend SHALL render the localized name (e.g., `JP-13` → "東京都" for `ja`, "Tokyo" for `en`)

#### Scenario: Display home area in region setup

- **WHEN** the region setup sheet presents area options to the user
- **THEN** the options SHALL display localized names
- **AND** the selected value sent to the backend SHALL be structured as a `Home` message with `country_code` and `level_1`

#### Scenario: A venue outside Japan

- **WHEN** a concert card or a concert's detail shows a venue whose `admin_area` is `KR-41`, and another whose `admin_area` is `TW-TPE`
- **THEN** the first shows 「韓国」 and the second 「台湾」 in Japanese, and "South Korea" and "Taiwan" in English
- **AND** neither shows `KR-41` or `TW-TPE`
