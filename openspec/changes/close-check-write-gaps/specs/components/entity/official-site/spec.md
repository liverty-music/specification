## ADDED Requirements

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
