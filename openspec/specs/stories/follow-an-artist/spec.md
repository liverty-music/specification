# Follow an artist

## Purpose

A fan follows an artist and the follow takes effect at once; when the platform has never looked for that artist's concerts, a first concert search starts in the background, so the artist's upcoming concerts reach the catalog and the fan's Timetable without the fan waiting for it.

```mermaid
eventmodeling
tf 01 ui Fan_Discovery
tf 02 cmd FollowUseCase_Follow
tf 03 evt Follow_Created
tf 04 cmd ConcertUseCase_SearchNewConcertsOnFirstFollow
tf 05 cmd ConcertUseCase_SearchNewConcerts
tf 06 cmd ConcertCreationUseCase_CreateFromDiscovered
tf 07 evt Concert_Created
tf 08 rmo ConcertUseCase_ListFollowed
tf 09 ui Fan_Timetable
```

## Requirements

### Requirement: The follow is answered before any background work

When a signed-in fan follows an artist, FollowUseCase.Follow SHALL answer as soon as the Follow is stored; the artist SHALL show as followed at once, and nothing that happens in the background afterwards SHALL undo or fail the follow.

#### Scenario: Fan follows from Discovery

- **WHEN** a signed-in fan taps an artist on Discovery
- **THEN** the artist shows as followed at once and appears in My Artists at hype level Nearby

#### Scenario: Background search fails

- **WHEN** a fan follows an artist that has never been searched and the concert search fails
- **THEN** the fan still follows the artist and no error is shown

### Requirement: A first follow of a never-searched artist starts a concert search

When a fan newly follows an artist, the follow SHALL be announced together with storing it, and on that announcement ConcertUseCase.SearchNewConcertsOnFirstFollow SHALL start ConcertUseCase.SearchNewConcerts for the artist when it has never been searched; the concerts the search finds SHALL reach the catalog as the story stories/discover-new-concerts describes.

#### Scenario: Never-searched artist with announced concerts

- **WHEN** a fan follows an artist that has never been searched, and the search finds two newly announced concerts at known venues
- **THEN** once the search completes, both concerts are in the catalog and appear on the fan's Timetable

#### Scenario: Several fans follow a new artist at once

- **WHEN** two fans follow the same never-searched artist a few seconds apart
- **THEN** the artist's concerts are stored once, not twice

### Requirement: A follow starts no search for a searched artist or from the fan's app

When an artist has been searched before, following it SHALL start no search. The fan's app SHALL never start a concert search itself after a follow.

#### Scenario: Artist searched before

- **WHEN** a fan follows an artist that another fan followed yesterday
- **THEN** no concert search starts and the fan's Timetable shows the artist's concerts already in the catalog

### Requirement: A follow that cannot be announced fails

When a fan's new follow of an artist cannot be announced, it is not stored either and the fan's follow SHALL fail, so the fan can follow again.

#### Scenario: Follow not announced

- **WHEN** a fan follows a never-searched artist and the follow cannot be announced
- **THEN** the follow is not stored, the fan is told it failed, and a follow made again starts the search

### Requirement: Discovery tells the fan the artist has upcoming concerts

After a follow on Discovery, the Discovery screen SHALL look up the artist's concerts already in the catalog and, when it has any, tell the fan that the artist has upcoming events.

#### Scenario: Artist with upcoming concerts

- **WHEN** a fan follows an artist on Discovery that has upcoming concerts in the catalog
- **THEN** a message says the artist has upcoming events

#### Scenario: Artist without concerts yet

- **WHEN** a fan follows an artist on Discovery that has no concerts in the catalog
- **THEN** no such message is shown

### Requirement: The follow fills in the artist's official site

When the followed artist has no official site and the music catalog lists one, the site SHALL be stored for the artist after the follow, so later ticket-sale discovery can use it.

#### Scenario: Artist without an official site

- **WHEN** a fan follows an artist that has no official site and the music catalog lists its homepage
- **THEN** the artist's official site is that homepage shortly after the follow

### Requirement: A follow list never takes back the fan's choice

When a signed-in fan follows or unfollows an artist, every screen that shows the fan's follows SHALL show the choice at once and keep showing it while it is being saved, second attempt included. A follow list that arrives meanwhile, or that was asked for before the choice was saved, SHALL NOT take the choice back. When two lists were asked for, the later one SHALL stay, whichever arrives last.

#### Scenario: List arrives while a follow is being saved

- **WHEN** a signed-in fan follows ヨルシカ, a follow list without ヨルシカ arrives, and then the follow is saved
- **THEN** ヨルシカ is shown as followed throughout and afterwards

#### Scenario: List from before an unfollow arrives after it

- **WHEN** a follow list is asked for, the fan unfollows Vaundy and the unfollow is saved, and then the list arrives with Vaundy in it
- **THEN** Vaundy stays off the fan's follows, and the other artists of the list are shown

#### Scenario: List arrives between the two attempts of an unfollow

- **WHEN** the fan removes Vaundy on My Artists, the first attempt fails, a follow list with Vaundy arrives, and the second attempt succeeds
- **THEN** Vaundy is not shown at any point after the removal

#### Scenario: An earlier list arrives last

- **WHEN** two follow lists are asked for and the first one arrives after the second
- **THEN** the fan's follows are those of the second list

### Requirement: A refused choice takes back only itself

When a signed-in fan's follow or unfollow is refused, the app SHALL take back that choice and no other: every other artist the fan followed or unfollowed meanwhile SHALL stay as the fan left it.

#### Scenario: First of two follows fails

- **WHEN** the fan follows Ado and then YOASOBI before the first is saved, Ado is refused and YOASOBI is saved
- **THEN** YOASOBI is shown as followed and Ado is not

### Requirement: Choices about one artist are saved in the fan's order

When a signed-in fan makes several choices about one artist, the app SHALL send each only after the one before it was answered, so that the account ends as the fan's last choice says. Once the fan has followed or unfollowed the artist again, the app SHALL NOT send a failed earlier choice a second time and SHALL show no message about it.

#### Scenario: Unfollow right after a follow

- **WHEN** the fan follows Ado and unfollows Ado before the follow is saved
- **THEN** the unfollow is sent after the follow was answered, and the account does not follow Ado

#### Scenario: Followed again before the second attempt

- **WHEN** an unfollow of Vaundy fails after the fan has already followed Vaundy again
- **THEN** the unfollow is not sent a second time, no failure message is shown and the account follows Vaundy

### Requirement: A level picked on a follow goes with it

When a signed-in fan picks a hype level for an artist whose follow is still being saved and the follow is refused, the app SHALL say that the follow failed, as it does without the level, and SHALL NOT send the level.

#### Scenario: Follow refused after a level was picked

- **WHEN** the fan follows Ado, sets Ado to Away before the follow is saved, and the follow is refused at the plan's limit
- **THEN** the app says that the limit is reached, Away is not sent and Ado is not shown as followed

### Requirement: A follow list that arrives after sign-out is dropped

When a follow list, or the answer to a follow, an unfollow or a hype level, arrives after the fan signed out, no screen SHALL show it and the device SHALL keep nothing of it.

#### Scenario: List arrives after sign-out

- **WHEN** a fan signs out while a follow list is being read and the list arrives afterwards
- **THEN** no artist is shown as followed and the device holds no follow list
