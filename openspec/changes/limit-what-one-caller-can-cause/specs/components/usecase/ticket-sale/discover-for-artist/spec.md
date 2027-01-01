## ADDED Requirements

### Requirement: A daily discovery searches at most 10 artists

The daily run of DiscoverForArtist SHALL end once 10 of its artists were searched; an artist with no series that needs a search does not count. It SHALL take the artists with a series that was never searched first and then the others by their longest-waiting series. The number is a default, configurable per environment. When it did not get to every artist, the run SHALL log how many are left and count as successful.

#### Scenario: More artists than fit

- **WHEN** 14 artists have a series that needs a search
- **THEN** 10 are searched today, and the other 4 are due in tomorrow's run

#### Scenario: Artists with nothing to search

- **WHEN** 100 followed artists are in the run and 6 of them have a series that needs a search
- **THEN** all 6 are searched
