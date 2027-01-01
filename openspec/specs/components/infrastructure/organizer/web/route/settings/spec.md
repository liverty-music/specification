# components/infrastructure/organizer/web/route/settings Specification

## Purpose
The organizer console page that shows who the Organizer is to Liverty Music and to fans: its name, the Artists it represents, its business details shown on ticket sales, and the state of its payout account.

## Requirements

### Requirement: Organization and represented Artists

The page SHALL show the Organizer's name and the Artists it represents, read only, and SHALL say that Liverty Music changes them on request.

#### Scenario: Two represented Artists

- **WHEN** the Organizer XX Records represents Band A and Band B
- **THEN** the page shows XX Records with Band A and Band B

### Requirement: Business details, read only

The page SHALL show the Organizer's business details — legal name, representative name, business address, business phone number and contact email — read only, and SHALL say that Liverty Music entered them during vetting, that they are shown to fans on ticket sales as the business details disclosure (特商法 表記, the commercial transactions disclosure), and how to ask Liverty Music to change them.

#### Scenario: Complete details

- **WHEN** all five business details are registered
- **THEN** the page shows them and no warning

### Requirement: A missing business detail is shown as 未登録

A missing business detail SHALL be shown as 未登録 (not registered), with a note that sales cannot start until every detail is registered.

#### Scenario: Address missing

- **WHEN** the business address is not registered
- **THEN** the address shows 未登録 and the page says sales cannot start until it is registered

### Requirement: Payout account status and onboarding

While the Organizer has a payout account, the page SHALL show its status in words — 確認中 (being verified) for pending, 有効 (active) for active, or 要対応 (action needed) for restricted. While the Organizer has no payout account or it is not active, the page SHALL offer, after saying what the setup is and marked as opening an external site, Stripe で登録する (set up on Stripe) when there is no payout account, or Stripe で登録を続ける (continue setup on Stripe) when the account is pending or restricted.

#### Scenario: Active account

- **WHEN** the payout account is active
- **THEN** the page shows 有効 and no onboarding action

### Requirement: Without an active payout account the page says fans can still buy

While the Organizer has no payout account, the page SHALL show no status and SHALL NOT say that the payout account could not be loaded. While the Organizer has no payout account or it is not active, the page SHALL explain that fans can still buy tickets and only the payout waits.

#### Scenario: No payout account yet

- **WHEN** the Organizer has no payout account
- **THEN** the page shows no status and no load failure, says sales are not blocked, explains what is entered on Stripe and that Stripe brings the member back to Home, and offers Stripe で登録する

### Requirement: The page says what the Stripe setup is before the member leaves

While the Organizer has no payout account or it is not active, the page SHALL say before the member leaves the console what the setup is: that payouts go through Stripe, the payment provider of Liverty Music; that on Stripe's page the member enters the business, its representative's identity and the bank account to be paid into; and that the console moves to Stripe's page and Stripe brings the member back to the console's Home when done.

#### Scenario: Onboarding not finished

- **WHEN** the payout account is pending
- **THEN** the page shows 確認中, says sales are not blocked, explains what is entered on Stripe and that Stripe brings the member back to Home, and offers Stripe で登録を続ける

### Requirement: Each Stripe action opens a fresh onboarding page in the same tab

Either action, Stripe で登録する or Stripe で登録を続ける, SHALL ask Liverty Music for a fresh onboarding page through PayoutAccountService.StartOnboarding, stay unavailable until the answer arrives, and then open Stripe's onboarding page in the same tab. When the onboarding page cannot be prepared, the page SHALL stay, show Stripe のページを開けませんでした。もう一度お試しください。 (Stripe's page could not be opened; try again) and keep the action available.

#### Scenario: Member goes to Stripe

- **WHEN** the member selects Stripe で登録する or Stripe で登録を続ける
- **THEN** the action is unavailable while the onboarding page is prepared, and the same tab then opens Stripe's onboarding page

#### Scenario: Stripe's page cannot be prepared

- **WHEN** the member selects Stripe で登録を続ける and the onboarding page cannot be prepared
- **THEN** the page stays, shows Stripe のページを開けませんでした。もう一度お試しください。 and not the server's message, and the action is available again

### Requirement: A member whom Stripe brings back lands on Home

When Stripe brings the member back, whether onboarding was finished or its page had expired, the console SHALL open Home, which reads the payout account again and keeps showing the 要対応 item, opening this Settings page at the payout account, while the account is not active.

#### Scenario: Back from onboarding

- **WHEN** the member finishes onboarding on Stripe's page and Stripe brings them back
- **THEN** the console opens Home, which reads the payout account again: no payout item when the account is now active, or the 要対応 item 入金口座の登録が終わっていません while it is still pending

#### Scenario: Onboarding page expired

- **WHEN** the member opens Stripe's onboarding page after it expired and Stripe brings them back
- **THEN** the console opens Home with the 要対応 item, and selecting it opens Settings at the payout account with Stripe で登録を続ける
