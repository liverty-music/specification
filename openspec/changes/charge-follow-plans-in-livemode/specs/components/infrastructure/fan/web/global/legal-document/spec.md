# Spec Delta

## ADDED Requirements

### Requirement: The Privacy Policy names Stripe as the payment processor

The Privacy Policy SHALL name Stripe among the processors entrusted with personal data, with its operating company, for payment processing and the prevention of fraudulent use. It SHALL disclose the 越境移転 (cross-border transfer) that this entails: the recipient, its country (the United States), the categories of data (the payment details the fan enters, the user id, and the billing history) and the purpose. The list of screens that send data to Stripe SHALL include the plan payment (プランのお支払い). It SHALL state for how many years payment records are kept. Whether the wording legally suffices is a matter for the policy owner / legal counsel to confirm and is out of scope for this spec.

#### Scenario: Stripe disclosed before a plan is paid

- **WHEN** a fan opens the Privacy Policy
- **THEN** it names Stripe as a processor, the transfer to the United States with the data and the purpose, the plan payment among the screens that send data to Stripe, and how long payment records are kept

### Requirement: The limit of liability holds for paid plans

The Terms of Service SHALL limit the liability for ordinary negligence to the direct and ordinary damage the user suffered, and SHALL NOT base that limit on the service being free of charge, because HALL and ARENA are paid.

#### Scenario: Limit of liability

- **WHEN** the Terms of Service is displayed
- **THEN** the article on liability states the limit for ordinary negligence and does not say that the service is provided free of charge
