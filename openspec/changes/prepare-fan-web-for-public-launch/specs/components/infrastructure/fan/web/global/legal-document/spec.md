# Spec Delta

## ADDED Requirements

### Requirement: The Privacy Policy discloses ad measurement as 外部送信

The Privacy Policy SHALL carry a 外部送信 (external transmission, under the 電気通信事業法 Telecommunications Business Act) section that names each recipient of information the fan's browser sends to a third party, including the Google tag (Google) and the X Pixel (X), and for each one what is sent (for example the page address, the ad click identifier and the fact of a sign-up), why, and that turning Analytics off in Settings stops it.

#### Scenario: Ad tags disclosed
- **WHEN** a visitor opens the Privacy Policy
- **THEN** its 外部送信 section names Google and X, what each receives, the purpose, and that the Analytics setting turns it off

### Requirement: Legal pages give the support address

The Terms of Service, the Privacy Policy and the 特商法 表記 (Specified Commercial Transactions Act disclosure) SHALL give `support@liverty-music.app` as the contact address, and SHALL NOT give a personal address.

#### Scenario: Contact address
- **WHEN** a visitor reads the contact address of any legal page
- **THEN** it is `support@liverty-music.app`
