# OfficialSiteRefreshUseCase.RefreshOfficialSite

## Purpose

OfficialSiteRefreshUseCase.RefreshOfficialSite keeps an artist's official site in line with the music catalog, so discovery reads the artist's current site. It runs daily for a small batch of followed artists whose site was never checked or was checked more than 7 days ago.

```mermaid
sequenceDiagram
autonumber
participant UC as OfficialSiteRefreshUseCase.RefreshOfficialSite
participant Follow
participant Artist
Note over UC: runs daily at 04:00 Japan time
UC->>Follow: ListAll
break nobody follows any artist
  Note over UC: do nothing
end
UC->>Artist: ListStaleOfficialSite "age 7 days, limit a seventh of the followed artists"
loop each due artist, one at a time
  UC->>Artist: ListOfficialSiteRelations
  UC->>Artist: SelectOfficialSite
  break the artist's MBID changed meanwhile
    Note over UC: change nothing, the artist stays due
  end
  opt a URL is found
    UC->>Artist: GetOfficialSite
    alt the artist has no official site
      UC->>Artist: CreateOfficialSite "decided by the catalog"
    else the URL differs from the stored url, which the catalog decided
      UC->>Artist: UpdateOfficialSiteURL
    end
  end
  UC->>Artist: MarkOfficialSiteChecked
end
Note over UC: a failed artist records no check, and the run stops after 3 consecutive failed artists or at shutdown
```

## Requirements

### Requirement: RefreshOfficialSite stores a site for an artist that has none

OfficialSiteRefreshUseCase.RefreshOfficialSite SHALL take an artist id and MBID, read the catalog's homepage links with Artist.ListOfficialSiteRelations, pick the homepage with Artist.SelectOfficialSite and then, when a URL is found and the artist has no official site (Artist.GetOfficialSite returns NotFound), store it as a new OfficialSite decided by the catalog with Artist.CreateOfficialSite.

#### Scenario: Artist without a site gets one
- **WHEN** the artist has no official site and the catalog resolves to a URL
- **THEN** that URL is stored as the artist's official site with a fresh id, and the check time is now

### Requirement: RefreshOfficialSite brings the stored site in line with the catalog

When the homepage picked from the catalog is a URL that differs from the stored site's url and the catalog may replace that url (OfficialSite, "The catalog never replaces an admin's URL"), RefreshOfficialSite SHALL replace it with Artist.UpdateOfficialSiteURL. When the found URL equals the stored url, an admin decided the stored url, no URL is found, or Artist.ListOfficialSiteRelations fails with NotFound because the catalog has no artist for the MBID, it SHALL leave the stored site as it is.

#### Scenario: Catalog resolves to a different site
- **WHEN** the stored site is `http://hitsujibungaku.jimdo.com/` and the catalog resolves to `https://www.hitsujibungaku.info/`
- **THEN** the stored site keeps its id, its url becomes `https://www.hitsujibungaku.info/`, and the check time is now

#### Scenario: Catalog resolves to the stored site
- **WHEN** the catalog resolves to the URL already stored
- **THEN** the stored site is unchanged and the check time is now

#### Scenario: Catalog lists no active homepage
- **WHEN** the artist has a stored site and the catalog resolves to no URL
- **THEN** the stored site is kept and the check time is now

#### Scenario: No site anywhere
- **WHEN** the artist has no official site and the catalog resolves to no URL
- **THEN** no site is stored and the check time is now

#### Scenario: Admin corrected the site
- **WHEN** an admin replaced the catalog's wrong URL and the catalog still resolves to the wrong one
- **THEN** the admin's URL is kept and the check time is now

### Requirement: RefreshOfficialSite records the time of the check

After RefreshOfficialSite has stored, replaced or left the artist's official site, it SHALL record the check with Artist.MarkOfficialSiteChecked at the current time.

#### Scenario: MBID unknown to the catalog
- **WHEN** Artist.ListOfficialSiteRelations fails with NotFound
- **THEN** RefreshOfficialSite succeeds, the stored site is unchanged, and the check time is now, so the artist is not due again until 7 days later

### Requirement: RefreshOfficialSite stores nothing when the artist's MBID changed

RefreshOfficialSite SHALL store the site and the check only while the artist still has the given MBID, together, and one after the other with an admin's change of the site. When the artist's MBID changed during the catalog's answer, it SHALL change nothing and succeed, so the artist stays due and is read again under its new MBID.

#### Scenario: MBID corrected during the catalog's answer
- **WHEN** the artist's MBID is corrected while the catalog resolves the homepage of the old MBID
- **THEN** no site and no check time are stored, and the artist is still due

### Requirement: RefreshOfficialSite reports failures without recording a check
When Artist.ListOfficialSiteRelations (other than NotFound), Artist.GetOfficialSite (other than NotFound), Artist.CreateOfficialSite or Artist.UpdateOfficialSiteURL fails, OfficialSiteRefreshUseCase.RefreshOfficialSite SHALL fail with that error and SHALL NOT record a check, so the artist stays due. It SHALL fail with the error of Artist.MarkOfficialSiteChecked.

#### Scenario: Catalog unreachable
- **WHEN** Artist.ListOfficialSiteRelations fails with Unavailable
- **THEN** RefreshOfficialSite fails with Unavailable, the stored site is unchanged and no check time is recorded

### Requirement: RefreshOfficialSite runs daily for a small batch of due artists
Once a day at 04:00 Japan time, RefreshOfficialSite SHALL run, one artist at a time in the returned order, for the artists returned by Artist.ListStaleOfficialSite with an age of 7 days and a limit of the number of artists returned by Follow.ListAll divided by 7, rounded up. When nobody follows any artist, the run SHALL do nothing. The run SHALL stop after 3 consecutive failed artists and SHALL stop when it is asked to shut down; a failed artist does not stop the run otherwise.

#### Scenario: Batch size
- **WHEN** 133 artists are followed and 40 of them are due
- **THEN** the run refreshes the 19 artists returned first

#### Scenario: Nobody followed
- **WHEN** no fan follows any artist
- **THEN** the run refreshes nobody

#### Scenario: Consecutive failures
- **WHEN** the catalog is unreachable for 3 artists in a row
- **THEN** the run stops and the remaining artists stay due for the next run
