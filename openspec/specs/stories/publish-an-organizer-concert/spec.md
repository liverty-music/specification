# Publish an Organizer concert

## Purpose

An Organizer authors a concert for an Artist it represents, edits it while it is a draft, and publishes it; the published concert takes over matching discovered data and appears to fans according to its visibility. After publish the organizer corrects it, adds dates that are published on their own, and cancels dates.

```mermaid
eventmodeling
tf 01 ui Member_ConcertEditor
rf 11 rmo ConcertUseCase_ListByPlace ->> 01
tf 02 cmd SeriesUseCase_Create
tf 03 cmd SeriesUseCase_Update
rf 04 ui Member_Concert
tf 05 cmd SeriesUseCase_Publish
tf 06 evt Concert_Created
rf 07 cmd SeriesUseCase_Cancel ->> 04
tf 08 evt Event_Cancelled
rf 09 rmo ConcertUseCase_ListByArtist ->> 06 ->> 08
tf 10 ui Fan_Discovery
```

## Requirements

### Requirement: Draft to published

A concert created with SeriesUseCase.Create and edited with SeriesUseCase.Update SHALL stay out of every fan list until SeriesUseCase.Publish succeeds; after that a PUBLIC concert SHALL appear in ConcertUseCase.ListByArtist for its performers, and an UNLISTED one SHALL NOT.

#### Scenario: Public concert goes live
- **WHEN** an Organizer creates, edits and publishes a PUBLIC concert
- **THEN** ListByArtist for its performer returns the concert

#### Scenario: Unlisted concert stays off lists
- **WHEN** an Organizer publishes an UNLISTED concert
- **THEN** ListByArtist for its performer does not return it

### Requirement: Published concert takes over discovered data

When the performance an Organizer prepares is one fans already see as a discovered Concert, the member SHALL be able to confirm it with SeriesUseCase.Create or SeriesUseCase.Update, and from then on there SHALL be one Concert. Until it is published, fans SHALL see only what discovery found, whether before or after the Organizer began. When a PUBLIC concert is published, the same Concert SHALL become part of the Organizer's Series with its id kept, and SHALL NOT be announced to followers again.

#### Scenario: Discovered concert claimed

- **WHEN** a member finds a discovered Concert that a fan tracks through ConcertUseCase.ListByPlace, prepares it with a TicketStock and publishes it
- **THEN** the Concert's Series is the Organizer's Series, its id is unchanged, the TicketStock belongs to that Concert, and the fan still tracks it

#### Scenario: Discovery finds a concert being prepared

- **WHEN** an Organizer has prepared a concert and discovery then finds it through a co-performer
- **THEN** ListByArtist returns one Concert with what discovery found, and after the publish the same Concert with the Organizer's details

#### Scenario: Organizer gives up a discovered concert

- **WHEN** an Organizer cancels a draft that is a discovered Concert
- **THEN** ListByArtist still returns the Concert as discovery found it

### Requirement: Cancelled concert leaves fan lists

After SeriesUseCase.Cancel, the concert SHALL no longer appear in ConcertUseCase.ListByArtist.

#### Scenario: Cancel after publish
- **WHEN** the Organizer cancels a published PUBLIC concert
- **THEN** ListByArtist for its performer no longer returns it

### Requirement: A published concert gains a date

A date added with SeriesUseCase.Update to a published PUBLIC concert SHALL stay out of every fan list until SeriesUseCase.Publish publishes it; then it SHALL appear in ConcertUseCase.ListByArtist next to the earlier dates, and followers of the performers SHALL be told about the new date only.

#### Scenario: Tour adds a date
- **WHEN** an Organizer adds a date to a published PUBLIC tour, checks ListByArtist, then publishes the date
- **THEN** ListByArtist does not return the new date before the publish and returns it with the earlier dates after, and the announcement carries only the new date

### Requirement: A published concert is corrected

SeriesUseCase.Update on a published concert SHALL change the title and doors-open time that ConcertUseCase.ListByArtist returns, and SHALL refuse to change a published date's venue.

#### Scenario: Doors-open time announced after publish
- **WHEN** an Organizer publishes a concert without a doors-open time and later sets it with Update
- **THEN** ListByArtist returns the concert with the doors-open time

#### Scenario: Venue cannot move after publish
- **WHEN** an Organizer updates a published date with another venue
- **THEN** Update fails with FailedPrecondition and ListByArtist still returns the original venue

### Requirement: The lists by artist follow a change within 60 seconds

ConcertUseCase.ListByArtist and ListByArtists answer from a read at most 60 seconds old, so a concert that is published, changed or cancelled SHALL show in them as it now is within 60 seconds. The other requirements of this story that name ListByArtist are met within that time.

#### Scenario: Cancel seen within 60 seconds

- **WHEN** a fan lists an artist's concerts, the Organizer cancels one of them, and the fan lists them again 60 seconds after the first time
- **THEN** the cancelled concert is not listed
