# Spec Delta

## ADDED Requirements

### Requirement: Sync refuses more changes than its limit

Sync SHALL also take the most changes it may make to a copy that holds a dump. A change is an artist it would add, change or remove. When there would be more, Sync SHALL fail with FailedPrecondition, naming the three counts and the limit, and change nothing. A first import SHALL have no limit.

#### Scenario: More changes than the limit

- **WHEN** the copy holds a dump, the limit is 100,000 and the new dump differs in 100,001 artists
- **THEN** Sync fails with FailedPrecondition, and the copy and the applied dump are unchanged

#### Scenario: As many changes as the limit

- **WHEN** the copy holds a dump, the limit is 100,000 and the new dump differs in 100,000 artists
- **THEN** Sync applies the dump

#### Scenario: First import above the limit

- **WHEN** no dump was ever applied and the dump holds more artists than the limit
- **THEN** Sync applies the dump
