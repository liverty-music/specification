# Spec Delta

## MODIFIED Requirements

### Requirement: About Section
The system SHALL provide access to legal and licensing information via in-app routes, and a way to contact support at `support@liverty-music.app`. The About section SHALL hold the only Privacy Policy row on the Settings page.

#### Scenario: Legal links
- **WHEN** the About section is displayed
- **THEN** the system SHALL show links to Terms of Service, Privacy Policy, and Licenses and Credits (「ライセンスとクレジット」)
- **AND** each link SHALL target its in-app route (`/legal/terms`, `/legal/privacy`, `/legal/licenses`) rather than an external URL
- **AND** tapping a link SHALL navigate to the corresponding in-app legal document page

#### Scenario: Contact support
- **WHEN** a fan taps the お問い合わせ (Contact) row in the About section
- **THEN** the device's mail app opens a new message to `support@liverty-music.app`

## ADDED Requirements

### Requirement: Tell a friend about the app

The About section SHALL offer a 友達に教える (Tell a friend) row, to guests and signed-in fans alike. Tapping it SHALL hand the device's share sheet the app's name, one sentence on what the app does, and the address of the Welcome page carrying the campaign values of an app share (stories/recommend-liverty-music-to-a-friend); where the browser has no share sheet, the address SHALL be copied and a snack bar SHALL say so. The row SHALL send one usage analytics event stating whether the share completed, was cancelled or the address was copied.

#### Scenario: Share the app from Settings
- **WHEN** a fan taps 友達に教える and completes the share
- **THEN** the share sheet received the Welcome address with `utm_source=share` and `utm_campaign=app`, and one share event with the outcome completed is sent

#### Scenario: Browser without a share sheet
- **WHEN** a fan taps 友達に教える in a browser without a share sheet
- **THEN** the address is copied, a snack bar says it was copied, and one share event with the outcome copied is sent
