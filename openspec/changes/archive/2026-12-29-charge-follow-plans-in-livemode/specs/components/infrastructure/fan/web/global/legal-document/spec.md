# Spec Delta

## ADDED Requirements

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
