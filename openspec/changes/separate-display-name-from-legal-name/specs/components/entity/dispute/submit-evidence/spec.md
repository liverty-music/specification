## ADDED Requirements

### Requirement: The evidence names the buyer by full name

The account in the evidence SHALL carry the User's email address and, when the User has one, the full name. It SHALL NOT carry the display name.

#### Scenario: Buyer with both names
- **WHEN** SubmitEvidence is called with the account of a User whose full name is 山田 花子 and whose display name is `りん`
- **THEN** the submitted evidence names 山田 花子 and does not contain `りん`

#### Scenario: Buyer without a full name
- **WHEN** the account's User has no full name
- **THEN** the evidence is submitted with the email address and no name
