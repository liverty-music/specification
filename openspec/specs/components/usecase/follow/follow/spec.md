# Follow

## Purpose

FollowUseCase.Follow records that a fan follows an artist through Follow.Follow, which announces the new follow, and in the background stores the artist's official site when it is missing. The announcement is what starts a first concert search for a never-searched artist (ConcertUseCase.SearchNewConcertsOnFirstFollow). No failure in the background work changes the result of the follow.

```mermaid
sequenceDiagram
autonumber
participant UC as FollowUseCase.Follow
participant Follow
participant Artist
UC->>Follow: Follow "announces the new follow"
break Follow cannot be stored
  Note over UC: fail with FailedPrecondition (follow limit), ResourceExhausted (daily cap), Unavailable or Internal
end
break fan already follows the artist
  Note over UC: succeed, start no background work
end
Note over UC: in the background after answering, every failure ignored
UC->>Artist: GetOfficialSite
opt NotFound and the artist has an MBID
  UC->>Artist: Get
  UC->>Artist: ListOfficialSiteRelations
  UC->>Artist: SelectOfficialSite
  opt a site is found
    UC->>Artist: CreateOfficialSite "decided by the catalog, only while the MBID is the same"
  end
end
```

## Requirements

### Requirement: Follow creates the fan's Follow of the artist

Follow SHALL create the fan's Follow of the artist through Follow.Follow, which applies the follow limit of the fan's FollowPlan and the daily cap, and succeed once it is stored.

#### Scenario: Fan follows a new artist

- **WHEN** a fan follows an artist they do not follow
- **THEN** the Follow is stored and Follow succeeds

### Requirement: A Follow that cannot be stored fails and does nothing else

When the Follow cannot be stored, Follow SHALL do nothing else and fail: with FailedPrecondition when the fan is at the limit, with ResourceExhausted when the fan has newly followed 50 artists today, with Unavailable when Follow.Follow fails with Unavailable (its announcement cannot be recorded, so the call can be retried), and with Internal otherwise, including when the artist does not exist (Follow.Follow fails with NotFound).

#### Scenario: Fan at the limit of their plan

- **WHEN** a fan at Hall who follows 50 artists follows another artist
- **THEN** Follow fails with FailedPrecondition, nothing is stored and no background work is started

#### Scenario: Fan without a FollowPlan at 30

- **WHEN** a fan with no FollowPlan who follows 30 artists follows another artist
- **THEN** Follow fails with FailedPrecondition

#### Scenario: Daily cap reached

- **WHEN** a fan who has newly followed 50 artists today follows another artist
- **THEN** Follow fails with ResourceExhausted and nothing is stored

#### Scenario: Announcement cannot be recorded

- **WHEN** Follow.Follow fails with Unavailable
- **THEN** Follow fails with Unavailable and no background work is started

#### Scenario: Unknown artist

- **WHEN** the artist does not exist
- **THEN** Follow fails with Internal and no background work is started

### Requirement: A repeat follow changes nothing

When the fan already follows the artist, Follow SHALL succeed without changing the Follow or its hype level and without starting any background work.

#### Scenario: Fan follows the same artist twice

- **WHEN** a fan who follows an artist at Away follows it again
- **THEN** Follow succeeds, the hype level stays Away, and no background work is started

### Requirement: Official site resolved in the background

After a new Follow is stored, Follow SHALL, in the background and after answering the fan, look up the artist's official site when none is stored (Artist.GetOfficialSite returns NotFound) and the artist has an MBID. An artist that already has a site, has no MBID, or has no site in the catalog is left as is. Every failure in this work SHALL be ignored.

#### Scenario: Artist already has a site

- **WHEN** the followed artist already has an official site
- **THEN** no site is looked up

#### Scenario: Catalog lookup fails

- **WHEN** resolving the site fails
- **THEN** nothing is stored and the follow is unaffected

### Requirement: Follow stores the site the catalog has for the artist's MBID

To look up a followed artist's official site, Follow SHALL read the artist (Artist.Get), read the catalog's homepage links for the MBID (Artist.ListOfficialSiteRelations) and pick the site (Artist.SelectOfficialSite) and, when a site is found, store it as decided by the catalog (Artist.CreateOfficialSite), only while the artist still has that MBID.

#### Scenario: Artist without an official site

- **WHEN** a fan follows an artist that has an MBID, no stored official site, and a site in the catalog
- **THEN** the site is stored for the artist after the follow has been answered

#### Scenario: MBID corrected during the lookup

- **WHEN** the artist's MBID is corrected while the catalog is asked for the site of the old MBID
- **THEN** no site is stored, and the daily refresh reads the artist again under its new MBID

### Requirement: The official site look-up ends after 5 minutes

Follow SHALL give up the background look-up of an artist's official site after 5 minutes, so that look-ups that get no answer do not pile up.

#### Scenario: Look-up that does not end

- **WHEN** the catalog gives no answer to the look-up that a new Follow started
- **THEN** the look-up is given up after 5 minutes
