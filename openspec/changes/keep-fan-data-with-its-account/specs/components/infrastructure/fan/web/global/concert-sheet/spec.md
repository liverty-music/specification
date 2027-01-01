## ADDED Requirements

### Requirement: The official site button opens only web pages

The concert sheet SHALL show the official site button only for a source page that is an http or https address. For any other stored value it SHALL look as for a Concert without a source page.

#### Scenario: Stored value that is no web page

- **WHEN** the sheet opens for a Concert whose stored source page has another scheme
- **THEN** it has no official site button and nothing on it opens that address

#### Scenario: Web page

- **WHEN** the source page is `https://artist.example/live`
- **THEN** the button opens it
