## ADDED Requirements

### Requirement: A response that cannot be read is asked for once more

When a response ends normally but cannot be read, because it has no text or its text is not the structured result Search asked for, Search SHALL send the request once more, in the form the external service accepted. The second response SHALL end Search as a first one would, except that Search SHALL fail with an error other than Unavailable and DeadlineExceeded when it cannot be read either. A result with no concerts is a result that can be read.

#### Scenario: Broken response, then a readable one
- **WHEN** the external service's first response is cut in the middle of its structured result and its second response lists two concerts
- **THEN** Search returns the two concerts

#### Scenario: Response without text, then a readable one
- **WHEN** the external service ends its first response normally but with no text, and its second response lists two concerts
- **THEN** Search returns the two concerts

#### Scenario: Two responses that cannot be read
- **WHEN** neither the first nor the second response can be read
- **THEN** Search fails with an error other than Unavailable and DeadlineExceeded after those two requests

#### Scenario: Busy at the second request
- **WHEN** the first response cannot be read and the external service refuses the second request because it is busy
- **THEN** Search fails with Unavailable after those two requests

#### Scenario: Unreadable response to a request without the tool report
- **WHEN** the external service rejects the request as invalid, and its response to the request without the tool-call report cannot be read
- **THEN** Search sends a third request, also without the tool-call report, and returns its concerts

### Requirement: A response that cannot be read is logged with the place where it breaks

For every response that cannot be read, Search SHALL log a warning with the length of its text and of each part the text arrived in. When the response has text, the warning SHALL also carry the position at which reading failed and up to 500 characters of the text on each side of it.

#### Scenario: Broken in the middle
- **WHEN** a response of 12,000 characters in two parts cannot be read from its character 8,000 on
- **THEN** a warning is logged with the lengths of the text and of both parts, the position, and the text from 500 characters before it to 500 characters after it

### Requirement: A response that was stopped or has no candidate fails Search with a lasting error

A response that carries no candidate result, and a response not completed normally (stopped for too many tool calls, at the output limit or for any other reason) SHALL fail Search with an error other than Unavailable and DeadlineExceeded.

#### Scenario: Response without a candidate
- **WHEN** the external service answers successfully but with no candidate result
- **THEN** Search fails with an error other than Unavailable and DeadlineExceeded after that one request

#### Scenario: Too many tool calls
- **WHEN** the external service stops the response because the model made too many tool calls
- **THEN** Search fails with an error other than Unavailable and DeadlineExceeded after that one request

#### Scenario: Response not completed
- **WHEN** the external service stops the response at the output limit
- **THEN** Search fails with an error other than Unavailable and DeadlineExceeded after that one request

## MODIFIED Requirements

### Requirement: A failed request is classified, not retried

Search SHALL NOT send a request again because it failed, except as "An invalid request is sent once more without the tool report" and "A response that cannot be read is asked for once more" state; a caller that can wait searches again later. A transient failure — a timeout, a lost connection, a rate limit, a busy service, a server error or a temporary authorization failure — SHALL fail Search with Unavailable, so the caller records a failed search rather than a search that found nothing.

#### Scenario: Rate limited
- **WHEN** the external service refuses the request because of a rate limit
- **THEN** Search fails with Unavailable after that one request

#### Scenario: Busy
- **WHEN** the external service refuses the request because it is busy
- **THEN** Search fails with Unavailable after that one request

#### Scenario: Server error
- **WHEN** the external service answers the request with a server error
- **THEN** Search fails with Unavailable after that one request

#### Scenario: Connection lost
- **WHEN** the connection ends before the external service has answered
- **THEN** Search fails with Unavailable after that one request

## REMOVED Requirements

### Requirement: An unusable response fails Search with a lasting error

**Reason**: A response that cannot be read no longer fails Search at once.
**Migration**: "A response that was stopped or has no candidate fails Search with a lasting error" keeps the cases that still do, and "A response that cannot be read is asked for once more" takes the response without text and the broken one.
