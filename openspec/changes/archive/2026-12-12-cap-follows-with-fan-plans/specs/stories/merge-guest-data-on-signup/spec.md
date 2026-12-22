## ADDED Requirements

### Requirement: Guest follows beyond the account's limit are not carried over

When the merge follows a guest's artist and the account refuses it because it is at the limit of its plan, the merge SHALL drop that artist from the guest data instead of keeping it for boot reconciliation, so it is never tried again, and SHALL continue with the rest. After the merge, when any artist was dropped this way, the fan app SHALL say 「フォローの上限に達したため、{n}組は引き継げませんでした」. A follow refused for the daily cap SHALL stay in the guest data and be retried on a later authenticated start.

#### Scenario: Returning account already at 25

- **WHEN** a guest who follows 10 other artists signs in to a LIVE HOUSE account that follows 25 artists
- **THEN** 5 of the guest's artists are followed, 5 are dropped from the guest data, and a message says 5組は引き継げませんでした

#### Scenario: Daily cap during the merge

- **WHEN** the account has newly followed 45 artists today and the guest follows 10 others
- **THEN** 5 are followed and the other 5 stay in the guest data for a later start

#### Scenario: Merge finished while the app starts

- **WHEN** follows left over from an earlier merge are refused for the account's limit while the app is starting, before any screen is shown
- **THEN** the message that they were not carried over is shown once the screen is

