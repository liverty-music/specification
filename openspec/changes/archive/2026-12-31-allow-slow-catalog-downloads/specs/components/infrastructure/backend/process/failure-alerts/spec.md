## MODIFIED Requirements

### Requirement: Every run of a scheduled job has a time limit

Every scheduled backend job SHALL have a time limit of at most 12 hours for each of its runs. A run that is still working when the time limit of its job passes SHALL be stopped. The time limit of the job that runs CatalogArtistUseCase.Import SHALL be 12 hours, because the time its download takes depends on the connection to the catalog's download site.

#### Scenario: Run that never finishes

- **WHEN** a run of a scheduled backend job hangs
- **THEN** it is stopped at the time limit of its job, at most 12 hours after it started

#### Scenario: Slow download of the music catalog

- **WHEN** a run of CatalogArtistUseCase.Import is still downloading a dump 5 hours after it started
- **THEN** it is not stopped, and goes on with the download
