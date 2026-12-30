# Spec Delta

## ADDED Requirements

### Requirement: An admin is alerted of a deadlock

An admin SHALL be alerted in the alert chat when a deadlock happens in the backend's database. The caller tries the change again, so without the alert nobody learns that two changes take their locks in different orders.

#### Scenario: Deadlock between two changes

- **WHEN** the database ends one of two changes because each waited for the other
- **THEN** an admin is alerted
