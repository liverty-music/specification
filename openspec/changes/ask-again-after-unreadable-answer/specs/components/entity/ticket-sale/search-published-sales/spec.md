## ADDED Requirements

### Requirement: A result that cannot be read is logged with the place where it breaks

For every result that cannot be read, SearchPublishedSales SHALL log the same warning as Concert.Search does for such a response.

#### Scenario: Broken in the middle
- **WHEN** a result of 3,000 characters cannot be read from its character 2,000 on
- **THEN** a warning is logged with the length of the text, the position, and the text from 500 characters before it to 500 characters after it

## MODIFIED Requirements

### Requirement: A failed search fails

SearchPublishedSales SHALL fail with an error, and return no sales, in these cases:

- The search service is unreachable or overloaded: Unavailable.
- The search service returns no result, stops a result before it is complete, or returns two results in a row that cannot be read: Internal.

A readable result that lists no sale SHALL return no sales without an error.

#### Scenario: No result
- **WHEN** the search service answers without a result
- **THEN** SearchPublishedSales fails with Internal

#### Scenario: Service unreachable
- **WHEN** the search service is unreachable
- **THEN** SearchPublishedSales fails with Unavailable

#### Scenario: Result stopped at the output limit
- **WHEN** the search service stops the result at the output limit
- **THEN** SearchPublishedSales fails with Internal after that one request

#### Scenario: Two unreadable results
- **WHEN** neither the first nor the second result can be read
- **THEN** SearchPublishedSales fails with Internal after those two requests

### Requirement: A search repeats its request only in two cases

SearchPublishedSales SHALL call the search service once per search, and again only in these cases, each at most once:

- The service rejects the first request as invalid: the same request without the optional report of the search service's own tool calls.
- A result ends normally but cannot be read, because it has no text or its text is not the structured result asked for: the same request, in the form the service accepted.

#### Scenario: Invalid request recovered without the tool report
- **WHEN** the search service rejects the request as invalid and accepts it without the tool-call report
- **THEN** SearchPublishedSales returns the sales of the second request

#### Scenario: Unreadable result, then a readable one
- **WHEN** the first result cannot be read and the second lists one sale
- **THEN** SearchPublishedSales returns that sale

## RENAMED Requirements

- FROM: `### Requirement: A search sends a second request only after an invalid one`
- TO: `### Requirement: A search repeats its request only in two cases`
