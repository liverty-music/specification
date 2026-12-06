## MODIFIED Requirements

### Requirement: A failed search fails

SearchPublishedSales SHALL call the search service once per search, and a second time only when the service rejects the first request as invalid: that second request SHALL be the same request without the optional report of the search service's own tool calls. SearchPublishedSales SHALL fail with an error, and return no sales, in these cases:

- The service is unreachable or overloaded: Unavailable.
- The service rejects the request: the matching error (InvalidArgument when the request without the tool-call report is rejected as invalid too, Unauthenticated, PermissionDenied when the service denies access, as it does once a spending limit has stopped it, ResourceExhausted when it refuses for a rate or spending limit, or DeadlineExceeded).
- The service returns no result, or a result that cannot be read: Internal.

A readable result that lists no sale SHALL return no sales without an error.

#### Scenario: Spend cap reached
- **WHEN** the search service denies access to the request because the monthly spend cap has stopped it
- **THEN** SearchPublishedSales fails with PermissionDenied

#### Scenario: Refused for a limit
- **WHEN** the search service refuses the request because a rate or spending limit is reached
- **THEN** SearchPublishedSales fails with ResourceExhausted

#### Scenario: No result
- **WHEN** the search service answers without a result
- **THEN** SearchPublishedSales fails with Internal

#### Scenario: Service unreachable
- **WHEN** the search service is unreachable
- **THEN** SearchPublishedSales fails with Unavailable

#### Scenario: Invalid request recovered without the tool report
- **WHEN** the search service rejects the request as invalid and accepts it without the tool-call report
- **THEN** SearchPublishedSales returns the sales of the second request

#### Scenario: Invalid request rejected twice
- **WHEN** the search service rejects the request as invalid with and without the tool-call report
- **THEN** SearchPublishedSales fails with InvalidArgument after those two requests
