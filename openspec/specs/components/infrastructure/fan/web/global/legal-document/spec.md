# Legal Document

## Purpose

Defines the in-app Terms of Service, Privacy Policy, and Licenses and Credits pages: their stable routes, guest reachability, ja/en localization, the required disclosure content for each document, and the build-time auto-generation of the OSS license list.

## Requirements

### Requirement: Privacy Policy discloses the actual data practices

The Privacy Policy SHALL accurately disclose, at minimum: the categories of personal data collected; the purposes of use; third-party processors and any cross-border transfer; how to withdraw analytics consent; and the contact channel for disclosure / correction / deletion requests. The disclosure SHALL reflect the system's real integrations and SHALL be revised when a new third-party data integration is added.

#### Scenario: Collected data and purposes are stated

- **WHEN** the Privacy Policy is displayed
- **THEN** it SHALL list the collected personal data categories (account identity, home area, follows, language preference, push subscription, analytics events, error reports, purchase records — orders, tickets and the full name and phone number given for 本人確認 (identity check) — and the purchase route, that is the referral code of the link the fan came from when a purchase was started) and the purpose of each use
- **AND** the purposes SHALL include 不具合の検出と修正 (detecting and fixing defects)

#### Scenario: Consent withdrawal and rights are explained

- **WHEN** the Privacy Policy is displayed
- **THEN** it SHALL explain that analytics consent can be withdrawn via the Settings privacy toggles, that error reports are still sent with the product-analytics toggle off, to detect and fix defects, and that those carry nothing that identifies the fan or the device and no steps before the error
- **AND** it SHALL provide a contact channel for disclosure / correction / deletion requests

### Requirement: The Privacy Policy names every recipient in a foreign country

For cross-border transfers, the Privacy Policy SHALL name each third-party recipient that receives personal data in a foreign country, including PostHog (see "The Privacy Policy discloses the transfer to PostHog"). Whether any particular wording legally suffices under APPI Article 28 is a matter for the policy owner / legal counsel to confirm and is out of scope for this spec.

#### Scenario: Third-party transfer and cross-border processing are disclosed

- **WHEN** the Privacy Policy is displayed
- **THEN** it SHALL identify third-party recipients / processors (analytics, email, push, search)
- **AND** it SHALL disclose the cross-border transfer of analytics data to PostHog Cloud EU

### Requirement: The Privacy Policy discloses the transfer to PostHog

For the transfer of usage analytics data and error reports to PostHog (operated by Klant Solutions B.V.; PostHog Cloud EU), the Privacy Policy SHALL state the recipient's country (Netherlands), the categories of data transferred (interaction / usage events captured via cookies and localStorage, and error reports: what failed, on which screen, and the steps before it), and its purposes (product analytics: improving the Service and measuring effectiveness; 不具合の検出と修正, detecting and fixing defects).

#### Scenario: PostHog is named as a cross-border recipient with country, categories, and purpose

- **WHEN** the Privacy Policy is displayed
- **THEN** it SHALL name PostHog (operated by Klant Solutions B.V.) as the recipient of a cross-border transfer of usage analytics data and error reports
- **AND** it SHALL state the recipient's country (Netherlands)
- **AND** it SHALL enumerate the categories of data transferred to PostHog (interaction / usage events captured via cookies and localStorage, and error reports)
- **AND** it SHALL state the purposes of that transfer (product analytics: improving the Service and measuring effectiveness; 不具合の検出と修正)

### Requirement: Terms of Service disclaims third-party data accuracy

The Terms of Service SHALL include, at minimum: the service description, account and prohibited-conduct terms, a disclaimer that third-party-sourced concert / ticket / sales information is not guaranteed accurate or current, limitation of liability, and governing law / jurisdiction.

#### Scenario: Third-party data disclaimer present

- **WHEN** the Terms of Service is displayed
- **THEN** it SHALL state that concert, ticket, and sales-timing information originates from third parties and is provided without a guarantee of accuracy or timeliness

### Requirement: The open-source licence list is generated from the shipped dependencies

The open-source section of the Licenses and Credits page SHALL be generated at build time from the production dependency tree, listing each bundled third-party package with its license and required attribution, so that the displayed list reflects what is actually distributed and does not require manual maintenance.

#### Scenario: License list reflects the production bundle

- **WHEN** the Licenses and Credits page is displayed
- **THEN** its open-source section SHALL list the third-party packages included in the production build with their license names and attribution / copyright notices

#### Scenario: List regenerates on dependency change

- **WHEN** the production dependency set changes and the app is rebuilt
- **THEN** the open-source section SHALL regenerate to match the new dependency set

### Requirement: Terms of Service state the official resale rules

The Terms of Service SHALL include an official resale (公式リセール) article. It SHALL state:
- that resale through the platform at face value is the only resale the Organizer consents to;
- that resale opens for a seat type of an event only when it sells out, and that otherwise a fan who cannot attend has no resale and no refund except when the event is 中止 (cancelled);
- the draw, the withdrawal, the listing and the refund, as the requirements below say.

#### Scenario: Resale article present

- **WHEN** the Terms of Service is displayed
- **THEN** it states when resale opens, that tickets are allocated by a daily draw and charged only on a win, the resale deadline, that a seat type that does not sell out has no resale, the 10% resale fee, and how the refund is made

### Requirement: The resale article states the daily draw and the charge

The official resale article SHALL state that a resale ticket is allocated by a draw, not first come, every day at 12:00 at the venue's local time (会場の現地時間) up to the day before the event, and a last time at the resale deadline, 4 hours before the start time; that a group's tickets are allocated together or not at all; and that the total is held on the fan's card from the application, charged only when the fan wins, and given back when the entry lapses, loses or is withdrawn.

#### Scenario: Draw time at the venue

- **WHEN** the Terms of Service is displayed
- **THEN** the resale article says the daily draw is at 12:00 at the venue's local time, not at 12:00 Japan time

### Requirement: The resale article states how an application ends without a ticket

The official resale article SHALL state that an application can be withdrawn while it waits for a draw, that one whose card authorization would expire before it could be charged ends and can be made again, and that a win whose card cannot be charged before admission opens, 3 hours before the start time, is cancelled.

#### Scenario: Ways an application ends disclosed

- **WHEN** the Terms of Service is displayed
- **THEN** the resale article says that an application can be withdrawn until a draw, that one whose card authorization would expire ends and can be made again, and that a win not charged by 3 hours before the start time is cancelled

### Requirement: The resale article states what happens to a listed ticket

The official resale article SHALL state that listing closes at the resale deadline, that an unsold ticket stays the fan's and remains valid, that a sale is not guaranteed, and that a listed ticket can be withdrawn until a draw allocates it and from then on cannot be used for entry unless the sale ends without a charge.

#### Scenario: Listed ticket's rules disclosed

- **WHEN** the Terms of Service is displayed
- **THEN** the resale article says that listing closes at the resale deadline, that an unsold ticket remains valid, that a sale is not guaranteed, and until when a listed ticket can be withdrawn

### Requirement: The resale article states the refund and the resale fee

The official resale article SHALL state that when the ticket is allocated and the winning fan is charged, it becomes invalid, a new ticket is issued to the winning fan, and the listing fan is refunded the face value minus a resale fee of 10% to the card they paid with; and that when a concert is cancelled after a resale, the resold ticket's fee is not returned.

#### Scenario: Fee kept after a cancelled concert disclosed

- **WHEN** the Terms of Service is displayed
- **THEN** the resale article says that the resale fee is 10% of the face value and is not returned when the concert is cancelled after the resale

### Requirement: The Privacy Policy discloses session recordings

The Privacy Policy SHALL state that, while the Session replay setting is on, the fan's screens are recorded for replay with all text and input values masked, that the checkout, lottery entry, identity check and Settings screens are never recorded, that the recordings are transferred to PostHog (Klant Solutions B.V., Netherlands) with the usage analytics data, their purpose (improving the Service), and that the Session replay toggle in Settings stops recording.

#### Scenario: Recording disclosed
- **WHEN** the Privacy Policy is displayed
- **THEN** it lists masked session recordings among the data transferred to PostHog, names the screens never recorded, and says how to stop recording

### Requirement: The Privacy Policy states what remains after withdrawal

The Privacy Policy SHALL state that order and ticket records are kept after an account's deletion for accounting, tax and dispute handling, with the retention period as a number of years, and that usage analytics data already collected is kept in a form that no longer identifies the fan. Whether the wording legally suffices is a matter for the policy owner / legal counsel to confirm and is out of scope for this spec.

#### Scenario: Withdrawal disclosed

- **WHEN** the Privacy Policy is displayed
- **THEN** it states how to delete an account, what blocks it, what is removed, that order and ticket records are kept with their retention period in years and why, and what happens to analytics data

### Requirement: The Privacy Policy states how an account is deleted and what goes

The Privacy Policy SHALL state that a fan can delete their account from Settings at any time unless a ticket for an upcoming event, a listed resale, a lottery or resale entry awaiting its draw or a purchase being paid is in progress; and that deletion removes the account, its sign-in, follows, notification settings, passkeys and identity check (本人確認) result.

#### Scenario: Account deletion disclosed

- **WHEN** the Privacy Policy is displayed
- **THEN** it says that the account can be deleted from Settings, names the four things in progress that block it, and lists what the deletion removes

### Requirement: The Licenses and Credits page credits the source of artist images
The Licenses and Credits page SHALL carry an image credit section, headed 「画像提供」 in Japanese and "Image credits" in English, that names fanart.tv as the source of the artist images the app shows, names the licence they are shared under (Creative Commons Attribution 3.0) and links to fanart.tv and to the text of that licence. The section SHALL be written by hand and SHALL NOT depend on the generated open-source list.

#### Scenario: Credit shown
- **WHEN** the Licenses and Credits page is displayed
- **THEN** it shows the image credit section with the name fanart.tv, the licence name, and links to fanart.tv and to the licence text

#### Scenario: Reachable without signing in
- **WHEN** a guest opens `/legal/licenses`
- **THEN** the image credit section is shown

#### Scenario: Language
- **WHEN** the app's language is English
- **THEN** the section is headed "Image credits" and its text is in English

### Requirement: The 特商法 表記 discloses who sells the plans and on what terms

The 特商法 表記 SHALL state the trade name (屋号) `pannpers.dev`, the contact email and that the name of the 販売業者 (the individual who sells the plans), their address and phone number are disclosed without delay on request, as the Consumer Affairs Agency allows an individual ([通信販売広告 Q&A](https://www.no-trouble.caa.go.jp/qa/advertising.html), Q15 and Q17). It SHALL NOT have a 運営統括責任者 row (the Act asks only a company to name one), nor present the trade name as that individual's name.

#### Scenario: Details disclosed on request

- **WHEN** the 特商法 表記 is displayed
- **THEN** it shows the trade name pannpers.dev, says the 販売業者's name, address and phone number are disclosed without delay on request, and has no 運営統括責任者

### Requirement: The 特商法 表記 states the plans' prices and renewal

The 特商法 表記 SHALL state the prices of HALL (月300円, 税込) and ARENA (月700円, 税込), a year's total of each (3,600円 and 8,400円) and that LIVE HOUSE is free; that a paid plan has no fixed term and renews every month until the fan cancels it; and that no other charge than the device's data costs applies.

#### Scenario: Disclosure content

- **WHEN** the 特商法 表記 is displayed
- **THEN** it shows the 販売業者's details, both prices with tax included and their yearly totals, that a paid plan renews until cancelled, the payment method and timing, when the plan starts, how to cancel, and that no refund is made for the rest of a period

### Requirement: The 特商法 表記 states the payment, the start and the cancellation

The 特商法 表記 SHALL state that payment is by credit card; that the first month is charged when the fan applies and each later month on the same day; that the plan is available as soon as the payment completes; that the fan can change or cancel the plan at any time on the Plan screen and keeps the plan until the end of the paid period; and that, by the nature of the service, the rest of a period is not refunded.

#### Scenario: Payment and cancellation disclosed

- **WHEN** the 特商法 表記 is displayed
- **THEN** it says that payment is by credit card, when the first and each later month is charged, that the plan is available as soon as the payment completes, and that a cancelled plan stays until the end of the paid period without a refund

### Requirement: Terms of Service state the follow plan terms

The Terms of Service SHALL include a follow plan article stating the three plans, their follow limits and monthly prices with tax included, that a paid plan renews automatically each month until cancelled; that a bigger plan applies at once and the difference for the rest of the period is charged at once; that a smaller plan or cancellation applies at the end of the paid period, without a refund for the rest of it; and that a renewal whose payment cannot be collected after retries ends the plan.

#### Scenario: Plan article present

- **WHEN** the Terms of Service is displayed
- **THEN** it states the plans and prices, auto-renewal, when changes apply, no refund for the rest of a period, what happens to follows when the limit drops, the daily follow cap, and the effect of deleting the account

### Requirement: The follow plan article states what happens to follows

The follow plan article of the Terms of Service SHALL also state that when a plan's limit drops below the number of artists the fan follows, the fan may choose the artists to keep beforehand, and otherwise the artists are kept by hype level and the rest are unfollowed; that a fan can newly follow at most 50 artists a day; and that deleting the account ends a paid plan without a refund.

#### Scenario: Follows over a lower limit disclosed

- **WHEN** the Terms of Service is displayed
- **THEN** the follow plan article says that the fan may choose beforehand the artists to keep when the limit drops, that otherwise they are kept by hype level and the rest are unfollowed, and that at most 50 artists a day can be newly followed

### Requirement: The Privacy Policy names Stripe as the payment processor

The Privacy Policy SHALL name Stripe, with its operating company, among the processors entrusted with personal data, for payment processing, fraud prevention and emails about payments. Its list of screens that send data to Stripe SHALL include プランのお支払い (plan payment). It SHALL state for how many years payment records are kept.

#### Scenario: Stripe disclosed before a plan is paid

- **WHEN** a fan opens the Privacy Policy
- **THEN** it names Stripe as a processor with the purposes, the plan payment among the screens that send data to Stripe, and how long payment records are kept

### Requirement: The Privacy Policy discloses the transfer to Stripe

The Privacy Policy SHALL disclose the 越境移転 (cross-border transfer) to Stripe: the recipient, its country (the United States), the data (payment details the fan enters, email address, user id, billing history) and the purposes (payment processing, fraud prevention, emails about payments).

#### Scenario: Transfer to the United States

- **WHEN** a fan opens the Privacy Policy
- **THEN** it names Stripe, LLC in the United States as a recipient, the email address among the data, and the emails about payments among the purposes

### Requirement: The limit of liability holds for paid plans

The Terms of Service SHALL limit the liability for ordinary negligence to the direct and ordinary damage the user suffered, and SHALL NOT base that limit on the service being free of charge, because HALL and ARENA are paid.

#### Scenario: Limit of liability

- **WHEN** the Terms of Service is displayed
- **THEN** the article on liability states the limit for ordinary negligence and does not say that the service is provided free of charge

### Requirement: The Privacy Policy discloses the display name

The Privacy Policy SHALL list the display name among the personal data collected, as optional, SHALL say that it is shown on the images the fan shares, and SHALL say that it is removed with the account.

#### Scenario: Display name in the policy
- **WHEN** the Privacy Policy is displayed
- **THEN** it lists the optional display name, its use on shared images, and its removal when the account is deleted
