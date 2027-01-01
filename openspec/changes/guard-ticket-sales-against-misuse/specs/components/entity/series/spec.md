## ADDED Requirements

### Requirement: The source page is a web page

A Series' source page, when it has one, SHALL be an address with the scheme http or https, a host, and no user name or password. A Series with any other source page is invalid, and storing it SHALL fail with InvalidArgument.

#### Scenario: Ordinary official page

- **WHEN** the source page is `http://artist.example/live`
- **THEN** the Series is valid

#### Scenario: No source page

- **WHEN** a Series has no source page
- **THEN** it is valid

#### Scenario: Not a web address

- **WHEN** the source page has another scheme than http or https
- **THEN** storing the Series fails with InvalidArgument

#### Scenario: Address that hides its host

- **WHEN** the source page is `https://official.example@other.example/`
- **THEN** storing the Series fails with InvalidArgument
