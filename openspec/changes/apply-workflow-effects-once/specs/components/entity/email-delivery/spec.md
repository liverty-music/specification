# Spec Delta

## Purpose

An EmailDelivery records that one requested email is being sent or was sent, so each request sends one email.

| attribute | meaning | constraint |
|-----------|---------|------------|
| key | the delivery key: names one request to send one email | required, unique, at most 80 characters |
| send start time | when the latest attempt to send started | required |
| send time | when the email was known to be sent | absent until sent; set once |

## ADDED Requirements

### Requirement: An EmailDelivery is Sent once its send time is set
An EmailDelivery SHALL be Sent when its send time is present. An attempt whose send start time is within the last 5 minutes SHALL be recent.

#### Scenario: Sent delivery
- **WHEN** the send time is present
- **THEN** the delivery is Sent

#### Scenario: Recent attempt
- **WHEN** the send start time is 2 minutes ago and the send time is absent
- **THEN** the attempt is recent
