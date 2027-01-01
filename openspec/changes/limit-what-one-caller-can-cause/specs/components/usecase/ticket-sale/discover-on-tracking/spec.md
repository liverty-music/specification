## ADDED Requirements

### Requirement: Tracking beyond the limit of fans' searches succeeds

When DiscoverForArtist searches nothing because the limit "A discovery a fan started is counted once per artist" is used up, DiscoverOnTracking SHALL go on with the next artist and succeed, and the journey SHALL stay Tracking. The series still needs a search, so a daily run takes it.

#### Scenario: Limit used up

- **WHEN** 600 searches were started by fans' actions in the last 30 days and a fan starts tracking an event of a never-searched series
- **THEN** no search is made now, the journey stays Tracking, and the series is due in the daily run
