# components/infrastructure/fan/api/server/request-size Specification

## Purpose

Limits how much of one request the fan API reads, so that a few large requests cannot use up the memory every fan's requests share.

## Requirements

### Requirement: A request to the fan API is at most 256 KiB

The fan API SHALL refuse a request message larger than 256 KiB, after any compression is undone, with ResourceExhausted and without reading the rest of it.

#### Scenario: Request too large

- **WHEN** a request message of 300 KiB arrives
- **THEN** it is refused with ResourceExhausted and no usecase runs

#### Scenario: Compressed request that grows too large

- **WHEN** a compressed message of 10 KiB would be 300 KiB uncompressed
- **THEN** it is refused with ResourceExhausted

#### Scenario: Ordinary request

- **WHEN** a fan registers a browser with a push address of 2048 characters
- **THEN** the request is served

### Requirement: Every text in a request has a maximum length

Every text a caller can send to the fan API SHALL have a maximum length, and a longer one SHALL be refused with InvalidArgument before a usecase runs. It SHALL be 100 characters for a name search, 8,192 characters for an ID token, the length the text's entity states where it states one, and 2,048 characters for every other text.

#### Scenario: Search query too long

- **WHEN** a name search is made with 101 characters
- **THEN** it is refused with InvalidArgument and the music catalog is not asked

#### Scenario: Longest search query

- **WHEN** a name search is made with 100 characters
- **THEN** it is answered

#### Scenario: Another text too long

- **WHEN** a browser is registered with a push address of 2,049 characters
- **THEN** it is refused with InvalidArgument and nothing is stored

#### Scenario: ID token of a fan with a long email

- **WHEN** a fan whose email has 165 characters deletes their account with an ID token of 2,400 characters
- **THEN** the request reaches the usecase
