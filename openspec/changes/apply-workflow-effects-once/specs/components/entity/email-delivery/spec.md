# Spec Delta

## Purpose

An EmailDelivery records that one requested email is being sent or was sent, so each request sends one email.

| attribute | meaning | constraint |
|-----------|---------|------------|
| key | the delivery key: names one request to send one email | required, unique, at most 80 characters |
| send time | when the email was known to be sent | absent until sent; set once |

## ADDED Requirements

### Requirement: An EmailDelivery is Sent once its send time is set
An EmailDelivery SHALL be Sent when its send time is present.

#### Scenario: Sent delivery
- **WHEN** the send time is present
- **THEN** the delivery is Sent
