# Artist

## Purpose

An Artist is a musical performer or group that fans follow for concert news. It is registered once per music-catalog identity (MBID) and carries community-curated images of itself. Artists are found by name search in the music catalog, among the artists similar to an artist, and among the registered artists with upcoming concerts; the music catalog says which artist an MBID names. The artists similar to an Artist are the Artists that the same people listen to, worked out from the listening service's published statistics. The music catalog is read from Liverty Music's copy of the catalog's published data, brought in line with each new dump the catalog publishes.

| attribute | meaning | constraint |
|-----------|---------|------------|
| id | the artist's identity in Liverty Music | required; a UUID, fresh for every new artist |
| name | display name of the performer or group | required; at least 1 character |
| mbid | the artist's identifier in the music catalog: the artist itself, which may differ from listening_mbid when the listening service's MBID names a namesake; when the music catalog merges a Verified artist's mbid into another MBID, the artist gets that MBID, unless another registered artist has it | required; a UUID of 36 characters; one artist per MBID |
| listening_mbid | the MBID the artist was first found under (until 2026-12 the former listening service's, which could name a namesake); a later search or similar-artist result under it still resolves to the artist | optional; absent for an artist registered from a fan's choice among namesakes; a UUID of 36 characters; equal to mbid unless mbid was corrected or the music catalog merged the MBID into another; an MBID is the mbid or listening_mbid of one artist only |
| mbid_status | whether mbid is known to name this artist and not a namesake in the music catalog | required; Unverified, Verified or Ambiguous |
| mbid_candidates | the well-known namesakes recorded when mbid was found ambiguous, among which a fan chooses whom to follow (and an admin may set the MBID) without a read of the catalog | optional; an ordered list of CatalogArtists, the artist's own mbid first when it is one of them; absent unless mbid_status is Ambiguous, and removed when the artist becomes Verified |
| known_names | the names the artist is found by: its name and the music catalog's aliases for it, each in normalized form | one or more once stored, each once; holds only the name until the catalog's aliases have been read; two artists may share a known name |
| fanart | the artist's community-curated images, grouped by kind: artist_thumb (square portrait), artist_background (wide backdrop), music_banner (wide banner) | optional; absent when the images were never checked or the last check found none; each kind holds zero or more images |
| fanart image | one image of a kind: its catalog id, URL, like count and language | URL required; like count 0 or more |
| fanart_sync_time | when the artist's images were last checked | optional; absent means never checked |
| hero_fanart_image_id | the catalog id of the background image the artist's ArtistHero was made from | optional; absent when the artist has no hero |
| official_site_check_time | when the artist's official site was last checked in the music catalog, whatever the check found | optional; absent means never checked |
| activity_ended | whether the music catalog marks the artist's activity as ended: the group dissolved or the solo artist died | required; false when the catalog records no end and when it was never checked; a hiatus is not an end |
| organizer | the Organizer that represents the artist | optional; at most one |

Events announced about it:

| event | announced by | carries |
|-------|--------------|---------|
| Artist.Created | Artist.Create | the Artist as registered |
| Artist.Represented | Organizer.AssociateArtist | the Artist with the Organizer as its organizer |

```mermaid
erDiagram
  Artist ||--o| OfficialSite : "has"
  Artist ||--o| ArtistHero : "is shown by"
  User ||--o{ Follow : "makes"
  Follow }o--|| Artist : "targets"
  Event }o--o{ Artist : "is performed by"
  Series }o--o{ Artist : "drafts as performers"
  Organizer |o--o{ Artist : "represents"
  Artist }o--o{ CatalogArtist : "shares its name with"
  Artist }o--o{ Artist : "is similar to"
```

States of mbid_status:

```mermaid
stateDiagram-v2
  [*] --> Unverified
  [*] --> Verified
  [*] --> Ambiguous
  Unverified --> Verified
  Unverified --> Ambiguous
  Ambiguous --> Verified
  Verified --> Verified
```

## Requirements

### Requirement: Artist identity and name are well-formed
An Artist SHALL have an MBID that is a UUID of 36 characters and a name of at least 1 character.

#### Scenario: Missing MBID
- **WHEN** an artist has no MBID
- **THEN** the artist is invalid

#### Scenario: Malformed MBID
- **WHEN** an artist's MBID is not a UUID of 36 characters
- **THEN** the artist is invalid

#### Scenario: Empty name
- **WHEN** an artist's name is empty
- **THEN** the artist is invalid

### Requirement: A new artist starts without images
A new Artist SHALL get a fresh unique id and SHALL start with no fanart, no fanart_sync_time, no hero_fanart_image_id and no official_site_check_time.

#### Scenario: New artist
- **WHEN** an artist is created from a name and an MBID
- **THEN** it has a fresh id, that name, that MBID as its mbid and its listening_mbid, mbid_status Unverified, no fanart, no fanart_sync_time, no hero_fanart_image_id, no official_site_check_time and activity_ended false

#### Scenario: Two new artists
- **WHEN** two artists are created from the same name and MBID
- **THEN** their ids differ

### Requirement: A new artist's listening MBID, status and activity follow how it is created
A new Artist's listening_mbid SHALL be the listening MBID it is created with (none for an artist registered from a fan's choice among namesakes), and its mbid_status SHALL be Unverified unless it is created with its MBID already verified or found ambiguous. Its activity_ended SHALL be false unless it is created Verified with the activity status the music catalog gives for its mbid.

#### Scenario: New artist created verified
- **WHEN** an artist is created from a name, listening MBID A, MBID B, mbid_status Verified and activity ended true
- **THEN** its listening_mbid is A, its mbid is B, its mbid_status is Verified and its activity_ended is true

#### Scenario: New artist chosen among namesakes
- **WHEN** an artist is created from a fan's choice of namesake with MBID B, mbid_status Verified and activity ended false
- **THEN** its mbid is B, it has no listening_mbid, its mbid_status is Verified, and it has no fanart

### Requirement: The best image of a kind is the most liked
For each image kind, the best image SHALL be the image with the highest like count; when several images share the highest count, the one listed first SHALL be the best; a kind with no images SHALL have no best image. Wherever an artist is presented to a client, each image kind SHALL show only its best image.

#### Scenario: Different like counts
- **WHEN** a kind has images with like counts 3, 7 and 1
- **THEN** the image with 7 likes is the best

#### Scenario: Equal like counts
- **WHEN** two images of a kind have the same highest like count
- **THEN** the one listed first is the best

#### Scenario: No images of a kind
- **WHEN** a kind has no images
- **THEN** the kind has no best image and the artist shows no image of that kind

### Requirement: One MBID names one artist
An MBID SHALL be the mbid or the listening_mbid of at most one Artist; one Artist may hold the same MBID as both. An Artist whose mbid was corrected keeps its listening_mbid, so the listening service's results still find the same Artist, with the same id. An Artist registered from a fan's choice among namesakes has no listening_mbid.

#### Scenario: Corrected artist keeps its identity
- **WHEN** an artist with listening_mbid A has its mbid corrected from A to B
- **THEN** looking it up by A or by B finds the same artist, with the same id and followers

#### Scenario: One owner per MBID
- **WHEN** MBID A is the listening_mbid of one artist
- **THEN** no other artist has A as its mbid or its listening_mbid

#### Scenario: Artist chosen among namesakes
- **WHEN** an artist is registered from a fan's choice of namesake B
- **THEN** its mbid is B and it has no listening_mbid

### Requirement: An artist is offered when verified and active, and by name search when its namesakes are recorded
An Artist SHALL be offered to fans in charts and similar artists only when its mbid_status is Verified and its activity_ended is false. In name search an Artist SHALL be offered when it is offered in charts, and also when its mbid_status is Ambiguous and it has at least one mbid_candidate, whatever its activity_ended: a fan then chooses which recorded namesake they mean.

#### Scenario: Verified and active
- **WHEN** an artist's mbid_status is Verified and activity_ended is false
- **THEN** it is offered in name search, charts and similar artists

#### Scenario: Not verified
- **WHEN** an artist's mbid_status is Unverified
- **THEN** it is not offered, whatever its activity_ended

#### Scenario: Ambiguous with recorded namesakes
- **WHEN** an artist's mbid_status is Ambiguous and it has two mbid_candidates
- **THEN** it is offered in name search only, not in charts or similar artists, whatever its activity_ended

#### Scenario: Ambiguous without recorded namesakes
- **WHEN** an artist's mbid_status is Ambiguous and it has no mbid_candidates
- **THEN** it is not offered

#### Scenario: Activity ended
- **WHEN** an artist's mbid_status is Verified and activity_ended is true
- **THEN** it is not offered

### Requirement: An artist is found by its known names
An Artist's known_names SHALL hold its name and every alias the music catalog gives for it, each in normalized form and each once. The normalized form of a name is the name with its compatibility forms unified (Unicode NFKC), its letters lowercased, its surrounding white space removed and each inner run of white space made one space. An Artist is known by a name when the name's normalized form is among its known_names.

#### Scenario: Letter case and width
- **WHEN** an artist's known names are derived from the name `Ｓａｕｃｙ　Dog`
- **THEN** they hold `saucy dog`, and the artist is known by `Saucy dog`

#### Scenario: Alias
- **WHEN** an artist named `ヨルシカ` has the catalog alias `Yorushika`
- **THEN** it is known by `yorushika` and by `ヨルシカ`

#### Scenario: Same name twice
- **WHEN** an alias differs from the name only in letter case
- **THEN** known_names holds it once

#### Scenario: Part of a name
- **WHEN** an artist's only name is `tomoo kosugi`
- **THEN** it is not known by `tomoo`

### Requirement: An Artist's id tells when it was registered

An Artist's id SHALL be a UUIDv7 made when the Artist is registered, so the time in the id is the time of registration. Correcting the MBID or refreshing the Artist SHALL NOT change the id.

#### Scenario: Artist registered

- **WHEN** an Artist is registered on 10 January at 12:00
- **THEN** the time in its id is 10 January at 12:00
