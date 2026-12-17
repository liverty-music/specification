# Spec Delta

## MODIFIED Requirements

### Requirement: A region groups first-level Areas

A region SHALL group only first-level Areas of its own country. A region SHALL have no parent and no replacement, and grouping an Area into a region SHALL NOT make the region the Area's parent.

#### Scenario: Prefecture in its region

- **WHEN** the region `JP-KANTO` groups `JP-13`
- **THEN** `JP-13` lists `JP-KANTO` among its regions and is still first-level, with no parent

#### Scenario: Lower-level Area in a region

- **WHEN** a region would group `FR-33`, which is not first-level
- **THEN** the grouping is invalid

#### Scenario: Area of another country in a region

- **WHEN** the region `JP-KANTO` would group `KR-11`
- **THEN** the grouping is invalid

#### Scenario: Region with a parent

- **WHEN** a region would have a parent or a replacement
- **THEN** the region is invalid
