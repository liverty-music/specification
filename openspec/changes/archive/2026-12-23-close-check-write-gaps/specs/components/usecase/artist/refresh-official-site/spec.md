## MODIFIED Requirements

### Requirement: RefreshOfficialSite brings the stored site in line with the catalog

OfficialSiteRefreshUseCase.RefreshOfficialSite SHALL take an artist id and MBID, read the catalog's homepage links with Artist.ListOfficialSiteRelations, pick the homepage with Artist.SelectOfficialSite and then:
- when a URL is found and the artist has no official site (Artist.GetOfficialSite returns NotFound), store it as a new OfficialSite decided by the catalog with Artist.CreateOfficialSite;
- when a URL is found, it differs from the stored site's url and the catalog may replace that url (OfficialSite, "The catalog never replaces an admin's URL"), replace it with Artist.UpdateOfficialSiteURL;
- otherwise (the found URL equals the stored url, an admin decided the stored url, no URL is found, or Artist.ListOfficialSiteRelations fails with NotFound because the catalog has no artist for the MBID), leave the stored site as it is.
After that it SHALL record the check with Artist.MarkOfficialSiteChecked at the current time.

It SHALL store the site and the check only while the artist still has the given MBID, together, and one after the other with an admin's change of the site. When the artist's MBID changed during the catalog's answer, it SHALL change nothing and succeed, so the artist stays due and is read again under its new MBID.

#### Scenario: Catalog resolves to a different site
- **WHEN** the stored site is `http://hitsujibungaku.jimdo.com/` and the catalog resolves to `https://www.hitsujibungaku.info/`
- **THEN** the stored site keeps its id, its url becomes `https://www.hitsujibungaku.info/`, and the check time is now

#### Scenario: Catalog resolves to the stored site
- **WHEN** the catalog resolves to the URL already stored
- **THEN** the stored site is unchanged and the check time is now

#### Scenario: Artist without a site gets one
- **WHEN** the artist has no official site and the catalog resolves to a URL
- **THEN** that URL is stored as the artist's official site with a fresh id, and the check time is now

#### Scenario: Catalog lists no active homepage
- **WHEN** the artist has a stored site and the catalog resolves to no URL
- **THEN** the stored site is kept and the check time is now

#### Scenario: No site anywhere
- **WHEN** the artist has no official site and the catalog resolves to no URL
- **THEN** no site is stored and the check time is now

#### Scenario: MBID unknown to the catalog
- **WHEN** Artist.ListOfficialSiteRelations fails with NotFound
- **THEN** RefreshOfficialSite succeeds, the stored site is unchanged, and the check time is now, so the artist is not due again until 7 days later

#### Scenario: Admin corrected the site
- **WHEN** an admin replaced the catalog's wrong URL and the catalog still resolves to the wrong one
- **THEN** the admin's URL is kept and the check time is now

#### Scenario: MBID corrected during the catalog's answer
- **WHEN** the artist's MBID is corrected while the catalog resolves the homepage of the old MBID
- **THEN** no site and no check time are stored, and the artist is still due
