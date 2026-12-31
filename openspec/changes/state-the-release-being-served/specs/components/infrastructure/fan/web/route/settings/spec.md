## ADDED Requirements

### Requirement: The version row shows the release in use

The About section SHALL hold a row 「バージョン」 (EN "Version") that shows the release version of the fan app, to guests and signed-in fans alike, so that a fan who writes to support can name it. Tapping the row SHALL copy the release version and confirm the copy in a snack. An app without a release version (a local build) SHALL show 「—」 in its place.

#### Scenario: Release shown

- **WHEN** a guest opens Settings in release v1.219.0
- **THEN** the row バージョン shows `v1.219.0`

#### Scenario: Release copied

- **WHEN** a fan taps the row バージョン in release v1.219.0
- **THEN** the clipboard holds `v1.219.0`, and a snack confirms the copy

#### Scenario: Local build

- **WHEN** Settings is opened in an app without a release version
- **THEN** the row バージョン shows 「—」
