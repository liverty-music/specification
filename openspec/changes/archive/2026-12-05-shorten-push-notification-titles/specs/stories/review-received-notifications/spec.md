## MODIFIED Requirements

### Requirement: Every notification sent to a fan is in the notification center

Every notification NotificationUseCase.Deliver records for a fan SHALL appear in the fan's notification center (NotificationUseCase.List), whether or not a browser accepted its push, rendered in the fan's current language, until 50 newer notifications push it out of the list or a record its subject names is deleted.

#### Scenario: Fan without push
- **WHEN** a fan who never allowed push notifications applied for a lottery and lost
- **THEN** the fan's notification center lists a notification titled with the artist whose text starts with 抽選は落選となりました。 (in Japanese)

#### Scenario: Fan with push
- **WHEN** a fan receives a concert_cancelled push on their phone and dismisses it
- **THEN** the notification center still lists it
