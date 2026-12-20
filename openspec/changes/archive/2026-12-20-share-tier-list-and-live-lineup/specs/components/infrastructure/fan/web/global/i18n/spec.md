## MODIFIED Requirements

### Requirement: Deprecated Colloquial Terms

The system SHALL maintain a registry of colloquial Japanese terms whose use in user-facing copy is forbidden in favor of entity-grounded vocabulary, and SHALL provide the canonical replacement guidance for each.

> **Enforcement model**: This requirement is normative (the `SHALL NOT` clauses below are binding on any change to JA user-facing copy). `make lint` SHALL fail when `推し` or `地元` appears in Japanese copy or in the web app manifest. For any other registered term, enforcement relies on the registry below as the single source of truth and on reviewer attention during PR review.

#### Scenario: 推し is deprecated in favor of entity-grounded vocabulary

- **WHEN** authoring or reviewing JA user-facing copy in `frontend/src/locales/ja/translation.json`
- **THEN** the token `推し` SHALL NOT appear, in the translation file or in the web app manifest
- **AND** the noun for an artist a user follows SHALL be expressed as `アーティスト` (mapping to the protobuf `Artist` entity)
- **AND** the act of marking an artist as followed SHALL be expressed with the verb `フォローする` (mapping to the `FollowService.Follow` RPC semantics)
- **AND** typical surface forms SHALL follow these patterns:
  - CTA verb phrase: `アーティストをフォローする`
  - Outcome phrase: `フォローしたアーティストの<…>`
  - Possessive phrase: `好きなアーティストの<…>` (when the relationship has not yet been formalized as a follow)

#### Scenario: 地元 is deprecated in favor of HOME

- **WHEN** authoring or reviewing JA user-facing copy or the web app manifest
- **THEN** the token `地元` SHALL NOT appear
- **AND** the home area SHALL be named with `HOME`, as in 「HOMEエリア」

#### Scenario: The lint rejects a deprecated term

- **WHEN** a Japanese translation or the web app manifest contains `推し` or `地元` and `make lint` runs
- **THEN** it fails

#### Scenario: Registry of deprecated terms maintained in this spec

- **WHEN** this requirement is in effect
- **THEN** this spec SHALL list every deprecated colloquial JA term alongside its canonical replacement guidance
- **AND** the initial registry SHALL contain at least:
  - `推し` → noun `アーティスト` (Layer A, entity-grounded) + verb `フォローする`
  - `地元` → `HOME` (the home area, as in 「HOMEエリア」)

#### Scenario: Adding a new deprecated term

- **WHEN** the team agrees that a previously-used JA colloquial term is no longer acceptable in user-facing copy
- **THEN** a row SHALL be added to this spec's deprecated-terms registry before or alongside the change that removes its remaining usages
- **AND** the row SHALL state the deprecated token and its canonical replacement guidance

### Requirement: Display localized admin-area names

The frontend SHALL convert ISO 3166-2 codes to human-readable names for display, using the browser's locale for language selection, and SHALL NOT show a raw code anywhere. A Japanese prefecture code SHALL show the prefecture's name. A code of another country SHALL show that country's name in the display language, taken from the code's two-letter country part, because the app has no names for other countries' subdivisions.

#### Scenario: Display admin_area in venue detail

- **WHEN** a venue's `admin_area` ISO 3166-2 code is displayed to the user
- **THEN** the frontend SHALL render the localized name (e.g., `JP-13` → "東京都" for `ja`, "Tokyo" for `en`)

#### Scenario: Display home area in region setup

- **WHEN** the home-area selector presents area options to the user
- **THEN** the options SHALL display localized names
- **AND** the selected value sent to the backend SHALL be structured as a `Home` message with `country_code` and `level_1`

#### Scenario: A venue outside Japan

- **WHEN** a concert card or a concert's detail shows a venue whose `admin_area` is `KR-41`, and another whose `admin_area` is `TW-TPE`
- **THEN** the first shows 「韓国」 and the second 「台湾」 in Japanese, and "South Korea" and "Taiwan" in English
- **AND** neither shows `KR-41` or `TW-TPE`
