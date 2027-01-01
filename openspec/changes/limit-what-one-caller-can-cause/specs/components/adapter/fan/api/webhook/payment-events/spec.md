## ADDED Requirements

### Requirement: A notice is at most 1 MiB

The endpoint SHALL refuse a notice larger than 1 MiB with ResourceExhausted, before it checks the signature and without reading the rest of it.

#### Scenario: Notice too large

- **WHEN** a notice of 2 MiB arrives
- **THEN** it is refused with ResourceExhausted and nothing changes

#### Scenario: Ordinary notice

- **WHEN** an authentic notice of 30 KiB arrives
- **THEN** it is applied
