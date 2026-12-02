# Spec Delta

## MODIFIED Requirements

### Requirement: About Section
The system SHALL provide access to legal and licensing information via in-app routes, and a way to contact support. The About section SHALL hold the only Privacy Policy row on the Settings page.

#### Scenario: Legal links
- **WHEN** the About section is displayed
- **THEN** the system SHALL show links to Terms of Service, Privacy Policy, and Licenses and Credits (「ライセンスとクレジット」)
- **AND** each link SHALL target its in-app route (`/legal/terms`, `/legal/privacy`, `/legal/licenses`) rather than an external URL
- **AND** tapping a link SHALL navigate to the corresponding in-app legal document page

#### Scenario: Contact support
- **WHEN** a fan taps the お問い合わせ (Contact) row in the About section
- **THEN** the device's mail app opens a new message to the support email address
