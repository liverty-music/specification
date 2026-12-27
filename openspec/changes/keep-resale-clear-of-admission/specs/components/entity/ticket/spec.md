## MODIFIED Requirements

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

## ADDED Requirements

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
