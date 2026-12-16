# Spec Delta

## Purpose

Records that the email of a key was sent.

## ADDED Requirements

### Requirement: MarkSent sets the send time once
MarkSent SHALL take a key and a time and SHALL set the send time when it is absent. A delivery already Sent SHALL keep its send time and the call SHALL succeed. It SHALL fail with NotFound when no delivery has the key.

#### Scenario: Marked sent
- **WHEN** MarkSent runs for a delivery that is not Sent
- **THEN** its send time is set

#### Scenario: Marked twice
- **WHEN** MarkSent runs again for a Sent delivery
- **THEN** the send time is unchanged and it succeeds

#### Scenario: Unknown key
- **WHEN** no delivery has the key
- **THEN** MarkSent fails with NotFound
