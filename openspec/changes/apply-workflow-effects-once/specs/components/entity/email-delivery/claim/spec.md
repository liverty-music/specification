# Spec Delta

## Purpose

Takes the attempt to send the email of a delivery key.

## ADDED Requirements

### Requirement: Claim creates the delivery once
Claim SHALL take a key and a time. When no EmailDelivery has the key, it SHALL store one with that send start time and return it as new. Otherwise it SHALL return the stored delivery unchanged. Of two concurrent claims of one key, exactly one SHALL get it as new.

#### Scenario: First claim
- **WHEN** Claim runs for a key with no delivery
- **THEN** a delivery is stored and returned as new

#### Scenario: Claimed before
- **WHEN** Claim runs for a key that has a delivery
- **THEN** the stored delivery is returned unchanged and not as new

#### Scenario: Claimed at once
- **WHEN** two callers claim the same new key at the same time
- **THEN** one gets it as new and the other gets the stored delivery
