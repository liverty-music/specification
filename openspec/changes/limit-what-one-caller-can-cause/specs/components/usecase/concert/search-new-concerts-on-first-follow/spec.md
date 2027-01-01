## ADDED Requirements

### Requirement: A follow beyond the limit of fans' searches succeeds

When SearchNewConcerts starts no search because the limit "Fans' actions start at most 600 searches in 30 days" is used up, SearchNewConcertsOnFirstFollow SHALL succeed, so the announced follow is not processed again. The Artist stays never searched and due since it was followed, so a daily run takes it when its turn comes.

#### Scenario: Limit used up

- **WHEN** 600 searches were started by fans' actions in the last 30 days, a fan follows a never-searched Artist, and 10 other Artists are due
- **THEN** no search starts now, the follow stays stored, and the next daily run searches the Artist
