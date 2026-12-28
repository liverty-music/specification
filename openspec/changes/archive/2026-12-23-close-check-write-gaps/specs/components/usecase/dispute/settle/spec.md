## ADDED Requirements

### Requirement: Settles of one Order run one at a time

Settles of Disputes of the same Order SHALL run one after the other, each counting what the one before it settled, so the Organizer never gives back more than its share of the Order.

#### Scenario: Two partial disputes closed at once
- **WHEN** two partial Disputes of one Order, whose Settlement is Released, are Lost at the same moment
- **THEN** the second Settle takes back a share computed after the first one is settled
