# Spec Delta

## Purpose

Search indexing is what the fan web tells search engines: which pages they may index, the list of public pages to find, and, in the HTML it serves, what each public page is about.

## ADDED Requirements

### Requirement: robots.txt names what may be indexed

`/robots.txt` SHALL be served as plain text, not the app's HTML, allowing the public pages (Welcome, the Concert pages, the legal pages, `/sign-in-help`) and disallowing the pages that need an account or a guest's own data (Timetable, Discovery, My Artists, Tickets, Settings and every screen under them, checkout, entries, orders, and the sign-in callbacks), and SHALL name `/sitemap.xml`.

#### Scenario: robots.txt
- **WHEN** a search engine requests `/robots.txt`
- **THEN** the response is `text/plain`, disallows `/timetable` and `/settings`, allows `/concerts/`, and names the sitemap's address

### Requirement: sitemap.xml lists the public pages

`/sitemap.xml` SHALL be served as an XML sitemap listing Welcome, the legal pages and the address of every Concert that has a public Concert page (ConcertUseCase.ListPublished). A Concert page that no longer exists SHALL leave the sitemap within 1 hour. When the Concerts cannot be read, the sitemap SHALL still list the other pages.

#### Scenario: Published concert listed
- **WHEN** an Organizer publishes a PUBLIC Series with one Event
- **THEN** within 1 hour `/sitemap.xml` lists that Event's `/concerts/<id>` address

#### Scenario: Concerts unreadable
- **WHEN** the Concerts cannot be read
- **THEN** `/sitemap.xml` still lists Welcome and the legal pages

### Requirement: Pages that need an account are not indexed

The HTML served for every page that `/robots.txt` disallows SHALL tell search engines not to index it, and every served page SHALL name its canonical address, without a query string.

#### Scenario: Campaign address of a Concert page
- **WHEN** a search engine fetches `/concerts/<id>?utm_source=share&utm_campaign=concert`
- **THEN** the page names `/concerts/<id>` as its canonical address
