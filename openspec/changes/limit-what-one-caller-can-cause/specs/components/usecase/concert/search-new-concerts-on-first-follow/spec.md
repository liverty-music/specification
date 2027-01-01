## ADDED Requirements

### Requirement: A follow beyond the limit of fans' searches succeeds

When SearchNewConcerts starts no search because the limit "Fans' actions start at most 20 searches in 24 hours" is used up, SearchNewConcertsOnFirstFollow SHALL succeed, so the announced follow is not processed again. The Artist stays never searched, so a daily run takes it before every Artist searched earlier.

#### Scenario: Limit used up

- **WHEN** 20 searches were started by fans' actions in the last 24 hours and a fan follows a never-searched Artist
- **THEN** no search starts now, the follow stays stored, and the next daily run takes the Artist before those searched earlier
