## RENAMED Requirements

- FROM: `### Requirement: A failed search clears the results and shows a warning snack`
- TO: `### Requirement: A failed search clears the results and shows an error snack`

## MODIFIED Requirements

### Requirement: Tap-to-refill flow
The system SHALL fetch similar artists on each bubble tap and manage the bubble pool's lifecycle accordingly.

#### Scenario: Successful tap and refill (Steps 3-4)
- **WHEN** a user taps an artist bubble
- **THEN** the system SHALL follow the tapped artist
- **AND** the system SHALL call `ArtistService.ListSimilar` with `limit=30` for the tapped artist
- **AND** the system SHALL put the deduplicated results first in the field, as "Similar Artist Chain Reaction" states, so they are shown at once
- **AND** the cycle SHALL repeat for subsequent taps (Step 6)

#### Scenario: No similar artists found
- **WHEN** the `ListSimilar` response leaves no new artist after deduplication
- **THEN** the system SHALL first refill from the top artists, as "Canvas replenishes bubbles when similar artists are exhausted" states
- **AND** the top artists' new artists SHALL enter the field first, in the same way as similar artists
- **AND** only when the top artists also leave no new artist SHALL the system display an informational snack 「{{name}}の類似アーティストはこれ以上ありません」, and then no bubble SHALL leave the screen or the field

#### Scenario: ListSimilar RPC failure
- **WHEN** the `ListSimilar` call fails
- **THEN** no bubble SHALL leave the screen or the field
- **AND** the system SHALL display an error snack to the user

### Requirement: A failed search clears the results and shows an error snack
A search that fails other than with NotFound SHALL clear the results, SHALL show neither loading nor the no-results message, and SHALL show an error snack saying the search did not complete; at most one such snack SHALL be visible or waiting at a time.

#### Scenario: Search times out
- **WHEN** the search fails with DeadlineExceeded
- **THEN** one error snack saying the search did not complete SHALL be shown
- **AND** neither results, loading nor the no-results message SHALL be shown

#### Scenario: Searches fail one after another
- **WHEN** three searches in a row fail
- **THEN** at most one search-failure snack SHALL be visible or waiting

#### Scenario: Searching again after a failure
- **WHEN** a search has failed and the fan presses Enter on the same query
- **THEN** the query SHALL be sent again

#### Scenario: Input that keeps a failed query
- **WHEN** a search has failed and the fan only adds a space after the query, then 2000 ms pass
- **THEN** no search request SHALL be sent
