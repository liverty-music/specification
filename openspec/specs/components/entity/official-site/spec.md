# OfficialSite

## Purpose

An OfficialSite is the official website of one Artist, used to ground concert discovery for that artist. It has an identity of its own, and an artist has at most one.

| attribute | meaning | constraint |
|-----------|---------|------------|
| id | the official site's identity | required; a UUID, fresh for every new official site |
| artist_id | the artist whose website it is | required; an existing artist |
| url | the website's address | required; a valid URI of 1 to 2048 characters |
| url_decided_by | who decided the url | required; Admin or Catalog |

```mermaid
erDiagram
  Artist ||--o| OfficialSite : "has"
```

## Requirements

### Requirement: A new official site gets a fresh id
A new OfficialSite SHALL be created from an artist id and a URL and SHALL get a fresh unique id.

#### Scenario: New official site
- **WHEN** an official site is created for an artist with a URL
- **THEN** it has a fresh id, that artist id and that URL

#### Scenario: Two new official sites
- **WHEN** two official sites are created from the same artist id and URL
- **THEN** their ids differ

### Requirement: Official site URL is a valid address
An OfficialSite's url SHALL be a valid URI of 1 to 2048 characters.

#### Scenario: Malformed URL
- **WHEN** an official site's url is not a valid URI
- **THEN** the official site is invalid

#### Scenario: Overlong URL
- **WHEN** an official site's url is longer than 2048 characters
- **THEN** the official site is invalid

### Requirement: An official site records who decided its URL

An OfficialSite SHALL record whether its url was decided by an admin (Admin) or read from the music catalog (Catalog).

#### Scenario: Site from the catalog
- **WHEN** an official site is created from the catalog's homepage of an artist
- **THEN** its url is recorded as decided by Catalog

### Requirement: The catalog never replaces an admin's URL

A URL from the catalog SHALL replace the url of an OfficialSite only when that url was decided by Catalog. An admin's URL SHALL replace either.

#### Scenario: Catalog against an admin's URL
- **WHEN** the url was decided by Admin and the catalog gives another URL
- **THEN** the catalog's URL does not replace it

#### Scenario: Catalog against a catalog's URL
- **WHEN** the url was decided by Catalog and the catalog gives another URL
- **THEN** the catalog's URL replaces it

#### Scenario: Admin against a catalog's URL
- **WHEN** the url was decided by Catalog and an admin gives another URL
- **THEN** the admin's URL replaces it and is recorded as decided by Admin
