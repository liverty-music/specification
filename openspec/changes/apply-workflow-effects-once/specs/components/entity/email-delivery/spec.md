# Spec Delta

## Purpose

An EmailDelivery records that one email about one business fact is being sent or was sent, so the email is sent once.

| attribute | meaning | constraint |
|-----------|---------|------------|
| key | the business fact the email is about: the kind of email and the id of the record it is about | required, unique, at most 80 characters |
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
