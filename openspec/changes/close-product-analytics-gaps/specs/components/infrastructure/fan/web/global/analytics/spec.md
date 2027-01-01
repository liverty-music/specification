# Spec Delta

## ADDED Requirements

### Requirement: A guest's unfollows and hype changes are recorded

While the fan is a guest, each unfollow SHALL send one usage analytics event with the artist and the number of artists the guest still follows, and each change of a hype level SHALL send one with the artist and the new level. Setting the level an artist already has SHALL send nothing unless the guest had never set it. A signed-in fan's are reported by the backend, and the app sends none for them.

#### Scenario: Guest unfollows

- **WHEN** a guest who follows 5 artists unfollows one
- **THEN** one guest unfollow event is sent with that artist and a count of 4

#### Scenario: Guest raises a level

- **WHEN** a guest changes an artist from Nearby to Away
- **THEN** one guest hype event is sent with that artist and Away

#### Scenario: Guest picks the same level again

- **WHEN** a guest who set an artist to Away picks Away for it again
- **THEN** no event is sent

#### Scenario: Signed-in fan

- **WHEN** a signed-in fan unfollows an artist and changes the level of another
- **THEN** the app sends neither guest event
