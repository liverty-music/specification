# components/entity/lottery-entry/get Specification

## Purpose
Returns one LotteryEntry by its id, in any state it has reached.

## Requirements

### Requirement: Get by id

Get SHALL return the entry with the given id, in any state, and SHALL fail with NotFound when none exists.

#### Scenario: Existing entry

- **WHEN** Get is called with the id of a stored entry
- **THEN** that entry is returned

#### Scenario: Unknown id

- **WHEN** no entry has the id
- **THEN** Get fails with NotFound
