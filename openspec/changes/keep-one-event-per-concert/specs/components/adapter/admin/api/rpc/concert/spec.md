## ADDED Requirements

### Requirement: Only admins merge concerts

ListMergeTargets and Merge SHALL require a signed-in caller holding the admin role, as List and Delete do, before any usecase runs. ListMergeTargets SHALL run ConcertUseCase.ListMergeTargets and return the Concerts with each Series and Artist they refer to once; Merge SHALL run ConcertUseCase.Merge.

#### Scenario: Admin merges
- **WHEN** a signed-in admin calls Merge with two Concerts of one date
- **THEN** ConcertUseCase.Merge runs and the call succeeds

#### Scenario: Non-admin merges
- **WHEN** a signed-in caller without the admin role calls Merge
- **THEN** it fails with PermissionDenied and neither Concert changes
