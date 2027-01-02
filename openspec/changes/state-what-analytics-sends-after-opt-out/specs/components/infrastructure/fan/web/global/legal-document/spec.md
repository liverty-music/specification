# Spec Delta

## MODIFIED Requirements

### Requirement: Privacy Policy discloses the actual data practices

The Privacy Policy SHALL accurately disclose, at minimum: the categories of personal data collected; the purposes of use; third-party processors and any cross-border transfer; what the Analytics setting stops and what it does not; and the contact channel for disclosure / correction / deletion requests. The disclosure SHALL reflect the system's real integrations and SHALL be revised when a new third-party data integration is added.

#### Scenario: Collected data and purposes are stated

- **WHEN** the Privacy Policy is displayed
- **THEN** it SHALL list the collected personal data categories (account identity, home area, follows, language preference, push subscription, analytics events, error reports, purchase records — orders, tickets and the full name and phone number given for 本人確認 (identity check) — and the purchase route, that is the referral code of the link the fan came from when a purchase was started) and the purpose of each use
- **AND** the purposes SHALL include 不具合の検出と修正 (detecting and fixing defects)

#### Scenario: Consent withdrawal and rights are explained

- **WHEN** the Privacy Policy is displayed
- **THEN** it SHALL explain that the Analytics setting stops the records of the screens the fan sees and what they do on them, that the records the service keeps (creating an account, signing in, follows, ticket journeys, notification settings, lottery results, purchases, admissions, plans) are used for analytics whatever the setting is, and that error reports are still sent with the setting off, to detect and fix defects, and that those carry nothing that identifies the fan or the device and no steps before the error
- **AND** it SHALL provide a contact channel for disclosure / correction / deletion requests

### Requirement: The Privacy Policy names every recipient in a foreign country

For cross-border transfers, the Privacy Policy SHALL name each third-party recipient that receives personal data in a foreign country, including PostHog (see "The Privacy Policy discloses the transfer to PostHog"). Whether any particular wording legally suffices under APPI Article 28 is a matter for the policy owner / legal counsel to confirm and is out of scope for this spec.

#### Scenario: Third-party transfer and cross-border processing are disclosed

- **WHEN** the Privacy Policy is displayed
- **THEN** it SHALL identify third-party recipients / processors (analytics, email, push, search)
- **AND** it SHALL disclose the cross-border transfer of analytics data to PostHog, Inc.

### Requirement: The Privacy Policy discloses the transfer to PostHog

For the transfer of usage analytics data and error reports to PostHog, the Privacy Policy SHALL name the recipient (PostHog, Inc.), its country (the United States), and where the data is stored (Germany) and may be handled. It SHALL state the basis of the transfer: a contract that holds PostHog, Inc. to measures equivalent to the Act on the Protection of Personal Information, which a fan can ask about. It SHALL NOT rely on the EU's adequacy designation.

#### Scenario: PostHog is named as a cross-border recipient with country, categories, and purpose

- **WHEN** the Privacy Policy is displayed
- **THEN** it SHALL name PostHog, Inc. in the United States as the recipient of a cross-border transfer of usage analytics data and error reports
- **AND** it SHALL state that the data is stored in the EU (Germany) and may be handled in the United States and other countries
- **AND** it SHALL state the contract as the basis and how a fan asks about the measures

#### Scenario: No wrong company or basis

- **WHEN** the Privacy Policy or the onboarding consent notice is displayed, in any language
- **THEN** neither names Klant Solutions B.V. nor relies on the EU's adequacy designation

### Requirement: The Privacy Policy discloses session recordings

The Privacy Policy SHALL state that, while the Session replay setting is on, the fan's screens are recorded for replay with all text and input values masked, that the checkout, lottery entry, resale entry, identity check and Settings screens are never recorded, that the recordings are transferred to PostHog, Inc. with the usage analytics data, their purpose (improving the Service), and that the Session replay toggle in Settings stops recording.

#### Scenario: Recording disclosed
- **WHEN** the Privacy Policy is displayed
- **THEN** it lists masked session recordings among the data transferred to PostHog, names the checkout, lottery entry, resale entry, identity check and Settings screens as never recorded, and says how to stop recording

## ADDED Requirements

### Requirement: The Privacy Policy lists what PostHog receives

The Privacy Policy SHALL list the data transferred to PostHog: the records of the screens the fan sees and what they do on them, taken on the device; the records the service keeps, with the account's id; and error reports. It SHALL state the purposes: improving the Service, measuring effectiveness, and 不具合の検出と修正 (detecting and fixing defects).

#### Scenario: Both origins of the data are listed

- **WHEN** the Privacy Policy is displayed
- **THEN** it lists the records taken on the device through cookies and localStorage, the records the service keeps (creating an account, signing in, follows, ticket journeys, notification settings, lottery results, purchases, admissions, plans) and the error reports (what failed and on which screen, and, while the Analytics setting is on, the steps before it) as data transferred to PostHog, with the purposes
