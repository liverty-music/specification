# Spec Delta

## ADDED Requirements

### Requirement: The lists by artist follow a change within 60 seconds

ConcertUseCase.ListByArtist and ListByArtists answer from a read at most 60 seconds old, so a concert that is published, changed or cancelled SHALL show in them as it now is within 60 seconds. The other requirements of this story that name ListByArtist are met within that time.

#### Scenario: Cancel seen within 60 seconds

- **WHEN** a fan lists an artist's concerts, the Organizer cancels one of them, and the fan lists them again 60 seconds after the first time
- **THEN** the cancelled concert is not listed
