# Spec Delta

## MODIFIED Requirements

### Requirement: The consent section and the Analytics toggle in Japanese

In Japanese the consent section and its Analytics toggle SHALL read:

- Section 「サービス改善の協力」, introduced by 「Liverty Music はユーザーの皆さんと共に進化していきます。あなたの使い方が、次のアップデートを決める一番の手がかりになります。」
- Analytics: label 「画面の利用状況を共有する」, description 「どの画面で迷ったか、どこでエラーが起きたかを知って、改善に役立てます。名前・メールアドレス・電話番号などは送りません。オフにすると、見た画面や操作の記録を送らなくなります。アカウントの作成、ログイン、フォロー、購入など、サービスに保存される記録は、オフでも改善のための分析に使います。エラーの情報もオフでも送りますが、アカウントや直前の操作の情報は付けません。」

#### Scenario: Analytics toggle is labeled by its purpose

- **WHEN** the サービス改善の協力 section is rendered
- **THEN** the product-analytics toggle SHALL be bound to the product-analytics consent purpose
- **AND** its label SHALL read 「画面の利用状況を共有する」 in Japanese
- **AND** its description SHALL say that it is used to find where fans get lost and where errors occur, that name, email address and phone number are not sent, that turning it off stops the records of the screens seen and what the fan does on them, that the records the service keeps are used for analytics all the same, and that error information is still sent then, without the account and the steps before the error

### Requirement: The onboarding consent notice makes no false claim

The onboarding consent notice SHALL follow the rule of the Settings consent toggles: its introduction SHALL be true for a guest and for a signed-in fan, so it SHALL NOT call the analytics anonymous and SHALL say that they are linked to the account while the fan is signed in. What it says can be turned off SHALL be the records of the screens the fan sees and what they do on them, not analytics as a whole. It SHALL name the company that receives the data, its country and where the data is stored.

#### Scenario: Consent notice makes no anonymity claim

- **WHEN** the onboarding consent notice's introduction is shown, in any language
- **THEN** it SHALL NOT describe the data as anonymous or anonymised
- **AND** it SHALL say that the analytics are linked to the account while the fan is signed in

#### Scenario: Consent notice promises only what the setting does

- **WHEN** the onboarding consent notice is shown, in any language
- **THEN** it says that the records of the screens seen and of what the fan does on them can be turned off in Settings
- **AND** it does not say that all analytics can be turned off

#### Scenario: Consent notice names the recipient

- **WHEN** the onboarding consent notice is shown, in any language
- **THEN** it names PostHog, Inc. in the United States as the company the analysis is entrusted to, and says that the data is stored in the EU (Germany) and may be handled in the United States
