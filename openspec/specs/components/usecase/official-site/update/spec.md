# components/usecase/official-site/update Specification

## Purpose
OfficialSiteUseCase.Update corrects the URL of an artist's official site, so concert discovery reads the right page after staff replace a wrong one. It changes only the URL: the site keeps its id, and an artist without a site is not given one (Create does that).

## Requirements

### Requirement: Update replaces the URL of the artist's official site

OfficialSiteUseCase.Update SHALL take an artist id and a URL, replace the URL of the artist's stored official site through Artist.UpdateOfficialSiteURL as decided by Admin, so the daily refresh keeps it, and return the error of Artist.UpdateOfficialSiteURL unchanged.

#### Scenario: Artist with a site

- **WHEN** Update is called for an artist whose site is a wrong URL, with the right URL
- **THEN** the artist's official site is the right URL, with the id it had

#### Scenario: Artist without a site

- **WHEN** Update is called for an artist that has no official site
- **THEN** Update fails with NotFound and nothing is stored

#### Scenario: Refresh after a correction
- **WHEN** Update replaced a wrong URL and OfficialSiteRefreshUseCase.RefreshOfficialSite runs a week later, with the catalog still giving the wrong URL
- **THEN** the official site keeps the URL given to Update

#### Scenario: Update during a refresh
- **WHEN** Update and OfficialSiteRefreshUseCase.RefreshOfficialSite run at the same time, with the catalog giving another URL
- **THEN** the official site has the URL given to Update
