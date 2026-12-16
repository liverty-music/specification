# Spec Delta

## Purpose

An EmailDelivery is the one email that one request asks for. The mail service keeps it; the backend keeps no copy.

| attribute | meaning | constraint |
|-----------|---------|------------|
| key | the delivery key: names one request to send one email | required, at most 80 characters |
| message id | the mail service's id of the email | present once the mail service has accepted it |

## ADDED Requirements

### Requirement: A delivery key names one request
A delivery key SHALL be derived from what the email is about (the record, the announcement or the request) and the kind of email, and SHALL be given to the sending process by whoever starts it. Running the same request again, also as a new run, SHALL use the same key, and every other request a different one. For an email with no record or announcement behind it, each accepted request SHALL get a new id, never one derived from the user or the address.

#### Scenario: Same request run again as a new run
- **WHEN** an admin runs the confirmation of an Order again as a new run
- **THEN** it uses the key of the first run

#### Scenario: Two requests
- **WHEN** a fan asks for a passkey registration link twice
- **THEN** the two sends have different keys
