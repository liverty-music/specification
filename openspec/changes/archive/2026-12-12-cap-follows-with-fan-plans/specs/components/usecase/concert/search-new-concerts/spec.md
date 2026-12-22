## MODIFIED Requirements

### Requirement: Skip when recently searched or discovered

Before searching, SearchNewConcerts SHALL read the Artist's ConcertSearch and return no concerts, performing no external search, when the ConcertSearch is fresh, recently discovered (discovery window 14 days by default), or in progress (pending timeout 20 hours, the time a background search may keep retrying). A ConcertSearch is fresh when its last search is within the freshness window (24 hours by default, configurable per environment); for a quiet Artist, one whose last find is more than 30 days ago or that has never been found, the freshness window SHALL be 7 days instead. Both quiet numbers are defaults, configurable per environment. An Artist never searched, whose last search failed and found nothing recently, or whose pending search started 20 hours ago or earlier, SHALL be searched.

#### Scenario: Searched 2 hours ago
- **WHEN** the Artist's last search completed 2 hours ago
- **THEN** no external search is performed and no concerts are returned

#### Scenario: New concert found 3 days ago
- **WHEN** the last search completed 30 hours ago and found a new concert 3 days ago
- **THEN** no external search is performed

#### Scenario: Another search running
- **WHEN** a search for the Artist started 5 hours ago and is still pending
- **THEN** no external search is performed

#### Scenario: Abandoned search
- **WHEN** a search for the Artist started 21 hours ago, is still pending, and nothing was found in the last 14 days
- **THEN** the external search is performed

#### Scenario: Previous search failed
- **WHEN** the last search failed 1 minute ago and nothing was found in the last 14 days
- **THEN** the external search is performed

#### Scenario: Quiet artist searched 5 days ago
- **WHEN** the freshness window is 96 hours, the Artist's last find was 40 days ago, and its last search completed 5 days ago
- **THEN** no external search is performed

#### Scenario: Quiet artist searched 8 days ago
- **WHEN** the Artist has never been found and its last search completed 8 days ago
- **THEN** the external search is performed

#### Scenario: Artist found 20 days ago
- **WHEN** the freshness window is 96 hours, the Artist's last find was 20 days ago, and its last search completed 5 days ago
- **THEN** the external search is performed
