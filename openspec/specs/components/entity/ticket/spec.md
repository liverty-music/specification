# Ticket

## Purpose

A Ticket is one account-bound admission right to an event, issued from an Order. Every Ticket is a 特定興行入場券 (covered ticket): it names the event and its user and states that resale without the Organizer's consent is prohibited.

| attribute | meaning | constraint |
|-----------|---------|------------|
| id | the ticket's identity | required, assigned on issuance |
| order | the Order that issued it | required |
| user | the account the ticket is bound to | required; never changes (official resale voids the ticket and issues a new one) |
| event | the event it admits to, which gives the date and venue on its face | required |
| identity verification | the identity verification the ticket is bound to | optional; set only when the sale the ticket was bought in required verification or, for a ticket bought through official resale, when any sale of the event does |
| resale without consent prohibited | the face states that resale without the Organizer's consent is prohibited | always true |
| status | lifecycle; a Voided ticket is no longer valid for entry | Issued or Voided |
| issue time | when the ticket was issued | required |
| admit time | when the ticket was let in at the venue | optional; absent until admitted, set once and kept when the ticket is later Voided |

Events announced about it:

| event | announced by | carries |
|-------|--------------|---------|
| Ticket.Admitted | Ticket.Admit | the Ticket with its admit time |

```mermaid
erDiagram
  Order ||--|{ Ticket : "issues"
  User ||--o{ Ticket : "holds"
  Event ||--o{ Ticket : "is admitted by"
  IdentityVerification |o--o{ Ticket : "binds"
  Ticket ||--o{ ResaleListing : "is offered by"
```

```mermaid
stateDiagram-v2
  [*] --> Issued
  Issued --> Voided
  Voided --> [*]
```

## Requirements

### Requirement: Every ticket is a covered ticket

Every Ticket SHALL carry the three conditions of a 特定興行入場券 (covered ticket): its face states that resale without the Organizer's consent is prohibited; it names the event (date and venue) and the eligible person, who is the Ticket's user, with no seat assigned; and it shows the user's full name and phone number as the User currently records them (本人確認, identity check).

#### Scenario: Issued ticket face
- **WHEN** a Ticket is issued
- **THEN** it states that resale without consent is prohibited, names its event and its user, shows the user's full name and phone number, and has no seat

#### Scenario: User corrects their details
- **WHEN** the Ticket's user changes their phone number
- **THEN** the Ticket's face shows the new phone number

#### Scenario: Resale flag cannot be false
- **WHEN** a Ticket states resale without consent is not prohibited
- **THEN** the Ticket is invalid

### Requirement: A new ticket starts Issued

A Ticket SHALL start in status Issued.

#### Scenario: New ticket

- **WHEN** a Ticket is issued
- **THEN** its status is Issued

### Requirement: A ticket is admissible only once and only while Issued

A Ticket SHALL be admissible exactly when its status is Issued, it has no admit time and none of its ResaleListings is being sold (entity/resale-listing "Being sold"). A Voided Ticket SHALL NOT be admissible, and a Ticket that has an admit time SHALL NOT be admissible again. Voiding a Ticket SHALL keep its admit time, so a refund after entry does not erase that the user was admitted.

#### Scenario: Issued and not yet admitted

- **WHEN** a Ticket is Issued and has no admit time
- **THEN** it is admissible

#### Scenario: Already admitted

- **WHEN** a Ticket is Issued and was admitted at 18:32
- **THEN** it is not admissible

#### Scenario: Voided

- **WHEN** a Ticket is Voided and has no admit time
- **THEN** it is not admissible

#### Scenario: Voided after entry

- **WHEN** a Ticket admitted at 18:32 is Voided by a dispute refund
- **THEN** its status is Voided and its admit time is still 18:32

### Requirement: Listable for resale

A Ticket SHALL be listable for resale, given whether its Order has an open or unsettled Dispute (Dispute, "Unsettled outcome"), only when its Order has no such Dispute, its status is Issued and it has no admit time. A Ticket that is not listable SHALL be refused a listing with FailedPrecondition: a resale would refund the fan from the same payment a Dispute is claiming back, a Voided Ticket admits no one, and an admitted Ticket has been used.

#### Scenario: Issued and not admitted

- **WHEN** a Ticket is Issued, has no admit time and its Order's only Dispute is Won
- **THEN** it is listable

#### Scenario: Voided ticket not listable

- **WHEN** a Ticket is Voided
- **THEN** a listing is refused with FailedPrecondition

#### Scenario: Admitted

- **WHEN** a Ticket is Issued and was admitted at 18:32
- **THEN** a listing is refused with FailedPrecondition

#### Scenario: Payment disputed

- **WHEN** a Ticket is Issued and not admitted, and its Order has an Open Dispute
- **THEN** a listing is refused with FailedPrecondition

### Requirement: A ticket being sold is not admissible until the sale ends

A Ticket whose listing is being sold SHALL NOT be admissible until the sale ends: the fan who won it has priority. When that fan cannot be charged, the Ticket SHALL be admissible again. A listing that is not being sold SHALL NOT keep its Ticket from being admissible.

#### Scenario: Listed and not allocated

- **WHEN** a Ticket is Issued, has no admit time and has a Listed listing that no draw allocated
- **THEN** it is admissible

#### Scenario: Being sold

- **WHEN** a Ticket is Issued, has no admit time and its listing is allocated to a Won ResaleEntry
- **THEN** it is not admissible

#### Scenario: Sale ended without a charge

- **WHEN** the ResaleEntry its listing was allocated to became Lost
- **THEN** the Ticket is admissible
