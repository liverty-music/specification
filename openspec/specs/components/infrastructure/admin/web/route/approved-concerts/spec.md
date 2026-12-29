# Approved Concerts

## Purpose

The admin console screen that lists every published concert, grouped by performing artist and then by series, so an admin can scan the catalog, delete a single event after confirming it, and open an artist's Artist concerts screen.

## Requirements

### Requirement: Admin console presents approved concerts grouped by artist and series

The admin console SHALL present the published concerts returned by `List` grouped
first by performing artist and then by series, computed client-side from the flat
`List` result. Each series SHALL be a collapsed disclosure that expands to its
individual events; the collapsed view SHALL summarise the series (event count and
date range) so the catalog stays scannable without expanding every series.

#### Scenario: Concerts shown grouped by artist then series

- **WHEN** an admin opens the approved-concerts screen
- **THEN** the published concerts SHALL be displayed grouped by performing artist
- **AND** within each artist they SHALL be grouped into collapsible series
- **AND** each collapsed series SHALL show its event count and date range

### Requirement: Each expanded event shows its date, times, venue and delete control

Each expanded event SHALL show its local date, start time, open time, and venue, with a
per-event manual delete control. Event columns SHALL align across all series and
artists.

#### Scenario: Expanding a series reveals its events

- **WHEN** an admin expands a series
- **THEN** its individual events SHALL be listed with local date, start time, open
  time, and venue
- **AND** each event SHALL expose a manual delete control

### Requirement: Deleting an approved concert is confirmed in a modal dialog first

Triggering delete SHALL open a modal confirmation; the `Delete` RPC SHALL
be issued only after the admin confirms.

#### Scenario: Delete requires confirmation in a modal dialog

- **WHEN** an admin activates an event's delete control
- **THEN** a modal confirmation dialog SHALL open identifying the target concert
- **AND** the dialog's confirm control SHALL receive initial focus so it can be
  confirmed with the Enter key, and dismissed (without deleting) with Escape
- **AND** the `Delete` RPC SHALL be issued only after the admin confirms

### Requirement: Each artist opens their concerts

Each artist group SHALL offer a link to that Artist's Artist concerts screen, where two Concerts that are one can be merged, whether or not an Organizer represents the Artist.

#### Scenario: Artist no Organizer represents
- **WHEN** an admin follows the link of an Artist that no Organizer represents
- **THEN** the Artist concerts screen of that Artist opens
