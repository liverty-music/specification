# Spec Delta

## ADDED Requirements

### Requirement: The identity verification result is shown on Settings

When a fan returns from the PocketSign app, the verification callback address SHALL show only a progress indicator while the result is confirmed, and SHALL then open Settings without keeping the callback address in the history. On success, Settings SHALL show the snackbar "本人確認が完了しました" and the identity verification badge SHALL read 確認済み without a reload. When this device has no verification in progress and the fan already has an Active IdentityVerification, Settings SHALL show no failure.

#### Scenario: Verification succeeds

- **WHEN** a fan returns from the PocketSign app and the verification is confirmed
- **THEN** Settings opens, shows the snackbar "本人確認が完了しました", the identity verification badge reads 確認済み and 本人確認する is not shown

#### Scenario: Callback opened again after success

- **WHEN** the callback address is opened again after the fan was verified
- **THEN** Settings opens with the identity verification badge 確認済み and no failure reason

### Requirement: A failed verification shows its reason until the next try

On failure, Settings SHALL show the reason inside the identity verification row, next to 本人確認する, and keep it until the fan starts verification again. The reasons are: no verification in progress on this device; verification not available right now; the card read did not finish or has expired; the verification details did not match; something else went wrong. When the card was already used to verify another account, Settings SHALL show that reason with the support contact and no 本人確認する.

#### Scenario: Card read not finished

- **WHEN** a fan returns from the PocketSign app before the card read finished
- **THEN** Settings opens with "カードの読み取りが終わっていないか、期限が切れました。もう一度お試しください。" next to 本人確認する, and the reason is still shown 10 seconds later

#### Scenario: Card already used by another account

- **WHEN** the card was already used to verify another account
- **THEN** Settings shows that reason with the support contact and does not show 本人確認する

#### Scenario: Verification unavailable

- **WHEN** verification is not available when the fan returns
- **THEN** Settings shows "本人確認は現在ご利用いただけません。時間をおいてお試しください。" next to 本人確認する

#### Scenario: No verification on this device

- **WHEN** the callback address is opened on a device with no verification in progress and the account is unverified
- **THEN** Settings shows "本人確認の手続きが見つかりませんでした。設定画面からもう一度お試しください。" next to 本人確認する

#### Scenario: Retry clears the reason

- **WHEN** a failure reason is shown and the fan presses 本人確認する
- **THEN** the reason is no longer shown

### Requirement: Settings judges a failure only after loading the IdentityVerification

Until Settings has loaded the fan's IdentityVerification, it SHALL show neither a failure reason nor 本人確認する, because it cannot yet tell a verified fan from an unverified one. When that load fails, the identity verification row SHALL say that the status could not be loaded instead of 未確認 and SHALL offer a reload that loads it again; it SHALL show neither a failure reason nor 本人確認する until a reload succeeds.

#### Scenario: Verified fan on a slow connection

- **WHEN** a fan with an Active IdentityVerification opens the callback address again on a device with no verification in progress, and the fan's IdentityVerification has not loaded yet
- **THEN** Settings shows no failure reason and no 本人確認する, and once it loads the badge reads 確認済み with still no failure reason

#### Scenario: Verification cannot be loaded

- **WHEN** a failure reason is waiting for Settings and loading the fan's IdentityVerification fails
- **THEN** the identity verification row shows "確認状況を読み込めませんでした" instead of 未確認, with 再読み込み, and shows no failure reason and no 本人確認する

#### Scenario: Verification loads on reload

- **WHEN** loading the fan's IdentityVerification failed, a failure reason is waiting, and the fan presses 再読み込み and the load succeeds for an unverified fan
- **THEN** the badge reads 未確認 and Settings shows the failure reason next to 本人確認する
