## ADDED Requirements

### Requirement: Verified-person dedupe via the provider user ID

The system SHALL identify the verified person by the provider user ID: the verification provider's ID for the User, a UUID scoped to this platform's service. The provider returns the same value for a person across card renewal, re-issue, certificate generation and certificate type, and another value to its other services, so scalpers are not detected across platforms (accepted). The system SHALL store only this ID as the person-identifying value, never the certificate 発行番号 (serial) or the 個人番号.

#### Scenario: Renewal keeps the same provider user ID (no duplicate on re-issue)

- **WHEN** a fan re-verifies after a card renewal / re-issue / cert-type change
- **THEN** the verification provider returns the same provider user ID, so the person re-links to their existing verified account rather than creating a second one

### Requirement: A person has at most one Active IdentityVerification

The system SHALL enforce at most one Active IdentityVerification per provider user ID. A second verification that maps to an existing provider user ID SHALL be rejected or routed to account recovery, and SHALL never silently create a second IdentityVerification.

#### Scenario: Second account for the same person is rejected

- **WHEN** a person whose account already has an Active IdentityVerification verifies again and the verification provider returns the same provider user ID
- **THEN** the system rejects the second verification (or offers account recovery), so one person maps to one verified account

### Requirement: Per-person limit signal and mixed populations

The system SHALL expose the verified person (the provider user ID) behind an account, so that lottery entries and checkouts can enforce per-person limits across accounts sharing the same provider user ID. The limit SHALL be per person only for a sale that requires verification. For any other sale only per-account limits apply and resistance to bulk accounts is not guaranteed; the platform SHALL state this scope and SHALL NOT claim per-person anti-scalping for such a sale.

#### Scenario: Per-person limit spans accounts of the same verified person

- **WHEN** a sale requires verification and enforces one lottery entry per person, and a verified person enters from a second account
- **THEN** the limit is evaluated against the provider user ID, so the second account cannot exceed it

#### Scenario: Non-requiring sale is only per-account

- **WHEN** a sale does not require verification
- **THEN** limits are per-account and the system does not represent this as per-person bulk-scalp resistance

### Requirement: Privacy — data minimization and deletion

The system SHALL specify a 利用目的 (purpose of use: identity verification and anti-scalp dedupe), notify the fan of it on acquisition, apply security controls, and by default store only the provider user ID. It SHALL retrieve and keep 基本4情報 only when a specific use case, such as an age gate, justifies it, SHALL never store the 個人番号 or the raw serial, and SHALL delete the raw certificate and response immediately after the provider's verification call.

#### Scenario: Only the provider user ID is retained by default

- **WHEN** verification completes for anti-scalp dedupe
- **THEN** the system stores the provider user ID and nothing more (no 基本4情報 unless a specific justified use case requires it, never the 個人番号 or raw serial)

### Requirement: Identity data is used only for its purpose and is deletable

The system SHALL delete stored identity data when its purpose ends or on a valid request. It SHALL honor the JPKI framework's 目的外利用禁止 (no use beyond the purpose); every check by the verification provider is logged and reported to J-LIS with its `check_purpose`. Being outside 番号法 does not reduce the duties under 個人情報保護法.

#### Scenario: Verified data is deletable

- **WHEN** the retention purpose ends or the fan makes a valid deletion request
- **THEN** the system deletes the stored identity data (subject to any lawful retention obligation)
