# Spec Delta

## RENAMED Requirements

- FROM: `### Requirement: OSS Licenses content is generated from the shipped dependencies`
- TO: `### Requirement: The open-source licence list is generated from the shipped dependencies`

## MODIFIED Requirements

### Requirement: The open-source licence list is generated from the shipped dependencies

The open-source section of the Licenses and Credits page SHALL be generated at build time from the production dependency tree, listing each bundled third-party package with its license and required attribution, so that the displayed list reflects what is actually distributed and does not require manual maintenance.

#### Scenario: License list reflects the production bundle

- **WHEN** the Licenses and Credits page is displayed
- **THEN** its open-source section SHALL list the third-party packages included in the production build with their license names and attribution / copyright notices

#### Scenario: List regenerates on dependency change

- **WHEN** the production dependency set changes and the app is rebuilt
- **THEN** the open-source section SHALL regenerate to match the new dependency set

## ADDED Requirements

### Requirement: The Licenses and Credits page credits the source of artist images
The Licenses and Credits page SHALL carry an image credit section, headed 「画像提供」 in Japanese and "Image credits" in English, that names fanart.tv as the source of the artist images the app shows, names the licence they are shared under (Creative Commons Attribution 3.0) and links to fanart.tv and to the text of that licence. The section SHALL be written by hand and SHALL NOT depend on the generated open-source list.

#### Scenario: Credit shown
- **WHEN** the Licenses and Credits page is displayed
- **THEN** it shows the image credit section with the name fanart.tv, the licence name, and links to fanart.tv and to the licence text

#### Scenario: Reachable without signing in
- **WHEN** a guest opens `/legal/licenses`
- **THEN** the image credit section is shown

#### Scenario: Language
- **WHEN** the app's language is English
- **THEN** the section is headed "Image credits" and its text is in English
