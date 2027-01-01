# components/infrastructure/backend/process/database-manual-queries Specification

## Purpose

Keeps a query that a person runs by hand on the production database from slowing the servers that share its database instance.

## Requirements

### Requirement: A query a person runs on the database ends after 30 seconds

The database SHALL end a query that a person runs with their own login when it takes longer than 30 seconds, unless the person raises the limit for their session. The limit SHALL NOT apply to the logins of the backend processes.

#### Scenario: Heavy query by hand

- **WHEN** a person signed in with their own login runs a query that takes longer than 30 seconds
- **THEN** the database cancels the query

#### Scenario: A person needs longer

- **WHEN** a person raises the limit for their session and runs a query that takes 1 minute
- **THEN** the query runs to its end

#### Scenario: Backend process

- **WHEN** a backend process signs in to the database
- **THEN** the limit does not apply to it
