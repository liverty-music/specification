# components/usecase/artist/verify-mbid Specification

## Purpose
ArtistUseCase.VerifyMBID checks that an Unverified artist's MBID names that artist and not a namesake in the music catalog: it marks the artist Verified with the MBID of the one well-known namesake (its own when none is well known), or marks it Ambiguous with its well-known namesakes recorded, among which the fan who follows it chooses; an error is logged only for an Ambiguous artist with no recorded namesake.

```mermaid
sequenceDiagram
autonumber
participant UC as ArtistUseCase.VerifyMBID
participant Artist
alt announced as created
  Note over UC: the announced artist
else daily run
  UC->>Artist: ListByMBIDStatus "Unverified, oldest first"
end
UC->>Artist: Get
break mbid_status is not Unverified
  Note over UC: change nothing
end
UC->>Artist: GetArtist "the canonical form of its MBID"
UC->>Artist: ListNamesakes "the artist's name"
UC->>Artist: DescribeNamesakes "the artist's canonical form and every other namesake"
Note over UC: a decision is stored only while the artist is Unverified and has the same mbid
alt no candidate is well known, or exactly one is
  UC->>Artist: GetArtist "name and activity status of the MBID to verify"
  UC->>Artist: VerifyMBID "that MBID, name, activity status, known names"
  opt the catalog does not know the MBID, or another registered artist holds it
    UC->>Artist: MarkMBIDAmbiguous "with the well-known candidates: none, or the artist holding the MBID"
    opt no candidate is recorded
      Note over UC: log an error naming the artist's id, name and MBID
    end
  end
else several are well known
  UC->>Artist: MarkMBIDAmbiguous "with the well-known candidates"
end
```

## Requirements

### Requirement: VerifyMBID reports failures
ArtistUseCase.VerifyMBID SHALL fail with NotFound when no artist has the id, and with the error of Artist.ListNamesakes, Artist.DescribeNamesakes, Artist.GetArtist or Artist.VerifyMBID, leaving the artist Unverified and unchanged, so a retry or the next daily run verifies it again, except in the following case and where the MBID is made ambiguous instead. Artist.GetArtist failing with NotFound for the first read of the artist's mbid is not a failure (the mbid is its own canonical form).

#### Scenario: Catalog unavailable
- **WHEN** Artist.ListNamesakes fails with Unavailable
- **THEN** VerifyMBID fails with Unavailable and the artist stays Unverified

#### Scenario: Knowledge base unavailable
- **WHEN** Artist.DescribeNamesakes fails with Unavailable
- **THEN** VerifyMBID fails with Unavailable, nothing is stored, and the artist stays Unverified

#### Scenario: Catalog unavailable when reading the name
- **WHEN** the MBID is decided and Artist.GetArtist then fails with Unavailable
- **THEN** VerifyMBID fails with Unavailable, nothing is stored, and the artist stays Unverified for the retry

#### Scenario: Unknown artist
- **WHEN** no artist has the id
- **THEN** VerifyMBID fails with NotFound

### Requirement: An unknown or already registered MBID to verify makes the MBID ambiguous
In ArtistUseCase.VerifyMBID, the catalog not knowing the MBID to verify (Artist.GetArtist fails with NotFound for it) SHALL make the MBID ambiguous, recorded with the well-known candidates (possibly none). Artist.VerifyMBID failing with AlreadyExists because another registered artist R holds the MBID to verify SHALL make the MBID ambiguous, recorded with that one candidate, so a fan who follows the artist is led to R.

#### Scenario: MBID the catalog has never known
- **WHEN** an Unverified artist has an MBID the catalog does not know, and the catalog has no artist of its name
- **THEN** the artist becomes Ambiguous with no recorded namesake, and an error naming the artist and the MBID is logged

#### Scenario: Corrected MBID already registered
- **WHEN** the one well-known candidate is the mbid or listening_mbid of another registered artist R
- **THEN** Artist.VerifyMBID fails with AlreadyExists, VerifyMBID marks the artist Ambiguous with that one candidate recorded and succeeds

### Requirement: VerifyMBID runs when an artist is registered and daily for unverified artists
When an artist is announced as created (Artist.Created), VerifyMBID SHALL run for it. Once a day at 05:00 Japan time, after the daily refresh of ArtistUseCase.Refresh, VerifyMBID SHALL run, one artist at a time, for every artist that Artist.ListByMBIDStatus returns as Unverified, oldest first.

#### Scenario: Artist announced
- **WHEN** an artist is announced as created with mbid_status Unverified
- **THEN** VerifyMBID runs for it

#### Scenario: Artist announced already verified
- **WHEN** an artist an admin registered with ArtistUseCase.Create, with mbid_status Verified, is announced as created
- **THEN** VerifyMBID runs for it and changes nothing

#### Scenario: Refresh slot first
- **WHEN** the daily run starts with artists in its refresh slot and Unverified artists
- **THEN** it refreshes the slot's artists before it verifies any Unverified artist

### Requirement: A failed VerifyMBID run for an announced artist is tried again
When an artist is announced as created (Artist.Created), a run of VerifyMBID for it that fails SHALL be tried again, or reported for an admin, as event-delivery "A delivery that fails for the moment is delivered again" and "A delivery that fails for good is reported and kept" say. An ambiguous result is not a failure and is not retried.

#### Scenario: Announcement retries exhausted
- **WHEN** VerifyMBID failed for an announced artist on every try
- **THEN** the artist stays Unverified and the next daily run verifies it

### Requirement: The daily VerifyMBID run stops on repeated failures or shutdown
The daily run of VerifyMBID SHALL stop after 3 consecutive failed artists, and an artist that failed stays Unverified for the next day. When the run is asked to shut down while it verifies, it SHALL stop there and SHALL NOT count the artist it was verifying as failed; the artists it did not reach stay Unverified for the next day.

#### Scenario: Run stopped while verifying
- **WHEN** the daily run is asked to shut down while it verifies an Unverified artist
- **THEN** it stops, counts no failed artist for the stop, and that artist and the ones after it stay Unverified

#### Scenario: Consecutive failures in the daily run
- **WHEN** the catalog is unreachable for 3 Unverified artists in a row
- **THEN** the daily run stops verifying and those artists stay Unverified

### Requirement: VerifyMBID stores the verified artist's names
For a verified MBID, ArtistUseCase.VerifyMBID SHALL give Artist.VerifyMBID the known names Artist.GetArtist returned for that MBID. An ambiguous result changes no known name.

#### Scenario: Namesake chosen
- **WHEN** the artist is verified with a namesake's MBID
- **THEN** it is found by that namesake's name and aliases

#### Scenario: Ambiguous
- **WHEN** the MBID is ambiguous
- **THEN** the artist's known names are unchanged

### Requirement: VerifyMBID decides the artist's MBID from its well-known namesakes
In ArtistUseCase.VerifyMBID, the artist's mbid and its canonical form count as one candidate, the artist's own. VerifyMBID SHALL decide:
- when no candidate is well known, the artist's own canonical form is verified;
- when exactly one candidate is well known, that one's MBID is verified (it may be the artist's own canonical form);
- when several candidates are well known, the MBID is ambiguous.

#### Scenario: Merged MBID with a namesake
- **WHEN** an Unverified artist's mbid M was merged into X, the catalog lists X and a namesake Y for its name, and only X is well known
- **THEN** the artist becomes Verified with mbid X: M and X count as one candidate

#### Scenario: Its own MBID is the only well-known one
- **WHEN** the catalog has two artists of the name and only the artist's own mbid is well known
- **THEN** the artist becomes Verified with its own mbid

#### Scenario: A namesake is the only well-known one
- **WHEN** the artist's mbid names a UK band the knowledge base has no entry for and the only other artist of the name, a Japanese band, is well known
- **THEN** the artist's mbid becomes the Japanese band's MBID, it becomes Verified, its listening_mbid is unchanged, and the Japanese band's name and activity status are adopted

#### Scenario: No well-known candidate
- **WHEN** the catalog has three artists of the name and the knowledge base has an entry for none of them
- **THEN** the artist becomes Verified with its own mbid

### Requirement: VerifyMBID verifies only an Unverified artist
ArtistUseCase.VerifyMBID SHALL take an artist id, get the artist with Artist.Get and, when its mbid_status is not Unverified, change nothing and succeed.

#### Scenario: Already verified
- **WHEN** VerifyMBID is called for an artist whose mbid_status is Verified or Ambiguous
- **THEN** it looks nothing up and changes nothing

### Requirement: VerifyMBID first reads the canonical form of the artist's MBID
When the artist's mbid_status is Unverified, ArtistUseCase.VerifyMBID SHALL first read the artist's mbid with Artist.GetArtist to learn its canonical form, the MBID the music catalog returns for it (a merged MBID is answered with the surviving artist; when the read fails with NotFound, the catalog does not know the mbid and the mbid is its own canonical form).

#### Scenario: Merged MBID
- **WHEN** an Unverified artist's mbid M was merged in the catalog into X, and the catalog's only artist of its name is X
- **THEN** the artist becomes Verified with mbid X

### Requirement: VerifyMBID finds the well-known candidates of the artist's name
After reading the canonical form of the artist's mbid, ArtistUseCase.VerifyMBID SHALL look the artist's name up with Artist.ListNamesakes and describe the artist's own canonical form and every other namesake's MBID with one Artist.DescribeNamesakes call; a candidate is well known when Artist.DescribeNamesakes describes its MBID.

#### Scenario: A well-known namesake found by its alias
- **WHEN** the artist is named "Sid", its own mbid names a French DJ the knowledge base has no entry for, and the catalog's Japanese band "シド" with the alias "Sid" is well known
- **THEN** the artist's mbid becomes the Japanese band's MBID and it becomes Verified

### Requirement: VerifyMBID stores a verified MBID with the catalog's name and status
For a verified MBID, ArtistUseCase.VerifyMBID SHALL take the catalog's name and activity status from Artist.GetArtist for it (the first read, when it is the artist's own) and then store the MBID Artist.GetArtist returned, that name (when not empty; otherwise the current name) and that status with one Artist.VerifyMBID, which marks the artist Verified; nothing is stored before every read has succeeded.

#### Scenario: No namesake
- **WHEN** an Unverified artist's name has no catalog artist other than its own mbid
- **THEN** the artist becomes Verified with its mbid, and the catalog's name and activity status are adopted

### Requirement: An ambiguous MBID is recorded with the well-known candidates
An ambiguous MBID SHALL be recorded with Artist.MarkMBIDAmbiguous, leaving the artist's mbid, together with the well-known candidates as CatalogArtists, each with the local_name and description Artist.DescribeNamesakes returned for it.

#### Scenario: Several well-known candidates
- **WHEN** the catalog has three artists named "Lisa" and the knowledge base has entries for LiSA and BLACKPINK's Lisa, but not for the artist's own mbid
- **THEN** the artist becomes Ambiguous with its mbid unchanged, Artist.MarkMBIDAmbiguous receives LiSA and BLACKPINK's Lisa in the catalog's order with their local_name and description, and nothing is logged at error level

### Requirement: The artist's own candidate is recorded first
The well-known candidates recorded for an ambiguous MBID SHALL be ordered: the artist's own first when it is well known (under its mbid as stored, with the details Artist.ListNamesakes returned for its mbid or canonical form, or with the catalog's name and activity status when the search did not return it), then the other well-known namesakes in the order Artist.ListNamesakes returned them.

#### Scenario: Own MBID among several well-known candidates
- **WHEN** the artist's own mbid and one namesake are both well known
- **THEN** the artist becomes Ambiguous and its own mbid is the first recorded namesake, with the details the name search returned for it

### Requirement: VerifyMBID logs an error only when no fan can choose
ArtistUseCase.VerifyMBID SHALL log nothing at error level for an ambiguous MBID with at least one recorded namesake: a fan chooses among them. With none recorded, no fan can choose, so it SHALL log an error naming the artist's id, its name and its MBID, which alerts an admin to set the MBID on the admin console.

#### Scenario: Ambiguous with no recorded namesake
- **WHEN** VerifyMBID records an artist's MBID as ambiguous with no namesake
- **THEN** it logs an error naming the artist's id, its name and its MBID

### Requirement: VerifyMBID stores a decision only for the artist it looked up

VerifyMBID SHALL store its decision only while the artist is still Unverified and still has the mbid the decision was made for. When either changed during the lookups, as after ArtistUseCase.CorrectMBID, VerifyMBID SHALL change nothing and succeed.

#### Scenario: MBID corrected during the lookups
- **WHEN** an admin sets the artist's MBID to X while VerifyMBID is looking the artist up and decides for Y
- **THEN** the artist stays Verified with mbid X, and VerifyMBID succeeds
