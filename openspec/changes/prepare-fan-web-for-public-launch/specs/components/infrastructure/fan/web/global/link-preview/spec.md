# Spec Delta

## ADDED Requirements

### Requirement: Concert page HTML tells search engines what the page is about

The HTML served for `/concerts/:id` of an event with a concert page SHALL also carry, without running the app's scripts: a `<title>` and a meta description with the same text as `og:title` and `og:description`; the canonical address `/concerts/<id>` on the app's origin; and structured data describing the Event as a music event: its name, start date and time with its time zone, the venue's name and address area, the performing Artists, the Series' cover image when there is one, the page's address, and the event status, which is cancelled for a 中止 (cancelled) Event. A page that gets the site-wide preview SHALL carry the site-wide title and description and no event structured data.

#### Scenario: Published event
- **WHEN** a search engine fetches `/concerts/<id>` of a published event whose page exists
- **THEN** the HTML carries the event's title and description, the canonical address `/concerts/<id>`, and music event structured data with the event's start, venue and performers

#### Scenario: Cancelled event
- **WHEN** a search engine fetches the page of a 中止 Event
- **THEN** its structured data states the event as cancelled
