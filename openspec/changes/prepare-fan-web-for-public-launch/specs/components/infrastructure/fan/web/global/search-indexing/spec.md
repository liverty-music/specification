# Spec Delta

## Purpose

Search indexing is what the fan web tells search engines: which pages they may index, the list of public pages to find, and, in the HTML it serves, what each public page is about.

## ADDED Requirements

### Requirement: robots.txt names the sitemap

`/robots.txt` SHALL be served as plain text, not the app's HTML, SHALL let search engines fetch every page, and SHALL name `/sitemap.xml`. It SHALL NOT disallow the pages that are kept out of the index: a search engine must be able to fetch them to read that they are not to be indexed.

#### Scenario: robots.txt
- **WHEN** a search engine requests `/robots.txt`
- **THEN** the response is `text/plain`, disallows no page, and names the sitemap's address

### Requirement: sitemap.xml lists the public pages

`/sitemap.xml` SHALL be served as an XML sitemap listing Welcome, the legal pages and the address of every Concert that has a public Concert page (ConcertUseCase.ListPublished). A Concert page that no longer exists SHALL leave the sitemap within 1 hour. When the Concerts cannot be read, the sitemap SHALL still list the other pages.

#### Scenario: Published concert listed
- **WHEN** an Organizer publishes a PUBLIC Series with one Event
- **THEN** within 1 hour `/sitemap.xml` lists that Event's `/concerts/<id>` address

#### Scenario: Concerts unreadable
- **WHEN** the Concerts cannot be read
- **THEN** `/sitemap.xml` still lists Welcome and the legal pages

### Requirement: Pages that need an account are not indexed

Every page that needs an account or shows a guest's own data (Timetable, Discovery, My Artists, Tickets, Settings and every screen under them, checkout, entries, orders, and the sign-in callbacks) SHALL be served with an instruction not to index it, while Welcome, the Concert pages, the legal pages and `/sign-in-help` SHALL be indexable, and every served page SHALL name its canonical address, without a query string.

#### Scenario: Account page linked from elsewhere
- **WHEN** a search engine fetches `/timetable` from a link on another site
- **THEN** the response tells it not to index the page

#### Scenario: Campaign address of a Concert page
- **WHEN** a search engine fetches `/concerts/<id>?utm_source=share&utm_campaign=concert`
- **THEN** the page names `/concerts/<id>` as its canonical address
