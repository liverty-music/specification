## MODIFIED Requirements

### Requirement: Official site resolved in the background

After a new Follow is stored, Follow SHALL, in the background and after answering the fan, look up the artist's official site when none is stored (Artist.GetOfficialSite returns NotFound) and the artist has an MBID: it reads the artist (Artist.Get), reads the catalog's homepage links for the MBID (Artist.ListOfficialSiteRelations) and picks the site (Artist.SelectOfficialSite) and, when a site is found, stores it as decided by the catalog (Artist.CreateOfficialSite), only while the artist still has that MBID. An artist that already has a site, has no MBID, or has no site in the catalog is left as is. Every failure in this work SHALL be ignored.

#### Scenario: Artist without an official site

- **WHEN** a fan follows an artist that has an MBID, no stored official site, and a site in the catalog
- **THEN** the site is stored for the artist after the follow has been answered

#### Scenario: Artist already has a site

- **WHEN** the followed artist already has an official site
- **THEN** no site is looked up

#### Scenario: Catalog lookup fails

- **WHEN** resolving the site fails
- **THEN** nothing is stored and the follow is unaffected

#### Scenario: MBID corrected during the lookup

- **WHEN** the artist's MBID is corrected while the catalog is asked for the site of the old MBID
- **THEN** no site is stored, and the daily refresh reads the artist again under its new MBID
