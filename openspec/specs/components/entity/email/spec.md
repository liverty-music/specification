# components/entity/email Specification

## Purpose
An Email is one email the product decided to send. The product keeps its id and kind; the address, the subject and the body are not kept, and the mail service holds the sent message.

| attribute | meaning | constraint |
|-----------|---------|------------|
| id | names this email, also to the mail service | required, UUIDv7 |
| kind | which email it is, such as order confirmation | required |
| create time | when the send was decided | required |

## Requirements

### Requirement: An Email is created once for each send a process decides
The process that sends SHALL create the Email as its first step and keep its id. Running a step of that process again SHALL use the same Email; a new run of the process from its start creates a new one.

#### Scenario: Send step run again
- **WHEN** an admin runs the send step of a failed confirmation again
- **THEN** it uses the Email the first run created

#### Scenario: Two requests
- **WHEN** a fan asks for a passkey registration link twice
- **THEN** two Emails exist
