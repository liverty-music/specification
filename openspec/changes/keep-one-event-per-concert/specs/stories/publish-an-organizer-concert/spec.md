## MODIFIED Requirements

### Requirement: Published concert takes over discovered data

When the performance an Organizer prepares is one fans already see as a discovered Concert, the member SHALL be able to confirm it with SeriesUseCase.Create or SeriesUseCase.Update, and from then on there SHALL be one Concert. Until it is published, fans SHALL see only what discovery found, whether discovery found the concert before the Organizer began or after. When a PUBLIC concert is published, the same Concert SHALL become part of the Organizer's Series with its id kept, and SHALL NOT be announced to followers again.

#### Scenario: Discovered concert claimed
- **WHEN** a member finds a discovered Concert that a fan tracks through ConcertUseCase.ListByPlace, prepares it with a TicketStock and publishes it
- **THEN** the Concert's Series is the Organizer's Series, its id is unchanged, the TicketStock belongs to that Concert, and the fan still tracks it

#### Scenario: Discovery finds a concert being prepared
- **WHEN** an Organizer has prepared a concert and discovery then finds it through a co-performer
- **THEN** ListByArtist returns one Concert with what discovery found, and after the publish the same Concert with the Organizer's details

#### Scenario: Organizer gives up a discovered concert
- **WHEN** an Organizer cancels a draft that is a discovered Concert
- **THEN** ListByArtist still returns the Concert as discovery found it
