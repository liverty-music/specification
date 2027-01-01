## ADDED Requirements

### Requirement: A follow on a day with many searches succeeds

When SearchNewConcerts starts no search because of "A follow starts no search once 70 Artists were searched in 24 hours", SearchNewConcertsOnFirstFollow SHALL succeed, so the announced follow is not processed again. The Artist stays never searched and due since it was followed, so a daily run takes it when its turn comes.

#### Scenario: Many searches already

- **WHEN** 70 Artists were searched in the last 24 hours, a fan follows a never-searched Artist, and 10 other Artists are due
- **THEN** no search starts now, the follow stays stored, and the next daily run searches the Artist
