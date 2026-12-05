## MODIFIED Requirements

### Requirement: Share token only on an unlisted series

A share token SHALL exist only on a published first-party Series whose visibility is UNLISTED, and it SHALL never be part of what a Series read returns. A Series SHALL take a first share token only when its visibility is UNLISTED and it has no share token yet; a Series that is not UNLISTED, a discovered Series included, or that already has a share token SHALL be refused a first share token with FailedPrecondition.

#### Scenario: Public series has no token
- **WHEN** a first-party Series is PUBLISHED with visibility PUBLIC
- **THEN** it has no share token

#### Scenario: Unlisted series without a token
- **WHEN** a first-party Series whose visibility is UNLISTED has no share token
- **THEN** it can take a first share token

#### Scenario: Public series offered a first token
- **WHEN** a first-party Series whose visibility is PUBLIC is offered a first share token
- **THEN** it is refused with FailedPrecondition

#### Scenario: Unlisted series that has a token
- **WHEN** an UNLISTED Series that has the token T1 is offered a first share token
- **THEN** it is refused with FailedPrecondition
