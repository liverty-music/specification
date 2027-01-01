# components/infrastructure/admin/web/route/artist-mbids Specification

## Purpose
The admin console's Artist MBIDs screen lists the artists whose MBID could not be verified automatically and lets an admin compare each one's namesakes in the music catalog and choose the right MBID, or enter it when the namesakes do not include it.

## Requirements

### Requirement: The screen lists the ambiguous artists

The admin console's navigation SHALL offer `Artist MBIDs`. The screen SHALL list the Artists that ArtistService.ListByMbidStatus returns for Ambiguous, oldest first, each with its name and MBID. When there is none, it SHALL show `No artist is waiting for an MBID choice.`

#### Scenario: Two ambiguous artists

- **WHEN** the admin opens the screen while two artists are Ambiguous
- **THEN** both are listed with their names and MBIDs

#### Scenario: Nothing to choose

- **WHEN** no artist is Ambiguous
- **THEN** the screen shows `No artist is waiting for an MBID choice.`

### Requirement: Selecting an artist shows its namesakes

Selecting a listed artist SHALL read CatalogArtistService.ListByArtist for it, which returns the namesakes recorded when the artist's MBID was found ambiguous, and show each CatalogArtist in the returned order with its name, country, life span, disambiguation and official site as a link. Each MBID SHALL link to the artist's page in the music catalog, opening in a new tab. The artist's current MBID SHALL be labelled `Current`.

#### Scenario: Namesakes shown

- **WHEN** the admin selects an artist whose current MBID names a UK band ended in 2002 and whose name a Japanese band with an official site shares
- **THEN** both are shown, the UK band labelled `Current` with life span 1995-10 to 2002-11, the Japanese band with its official site link

### Requirement: A namesake's life span is shown from its begin, end and activity_ended

A namesake's life span SHALL be shown as one of `<begin> to <end>`, `<begin> ended`, `<begin> active`, `to <end>`, `ended` or `active`: the begin when there is one, then `to` and the end when there is an end, otherwise `ended` when activity_ended is true and `active` when it is false.

#### Scenario: Namesake ended without an end date

- **WHEN** a namesake has begin 1998, no end and activity_ended true
- **THEN** its life span is shown as 1998 and `ended`, not `active`

#### Scenario: Current MBID listed without a life span

- **WHEN** the artist's current MBID is listed first with no begin and no end, and the catalog marks its activity as ended
- **THEN** it is labelled `Current` with life span `ended` alone

#### Scenario: Namesake with an end and no begin

- **WHEN** a namesake has no begin and an end of 2002
- **THEN** its life span is shown as `to 2002`

### Requirement: Reading the namesakes shows progress and offers a retry on failure

While the read of CatalogArtistService.ListByArtist for the selected artist is in progress the list shows `Loading namesakes…`; when it fails, the screen SHALL show `The namesakes could not be loaded. Try again.` with a `Try again` button that reads it again.

#### Scenario: Namesakes not loaded

- **WHEN** CatalogArtistService.ListByArtist fails
- **THEN** the screen shows `The namesakes could not be loaded. Try again.` and `Try again`

### Requirement: Choose sets the artist's MBID after a confirmation

Each namesake SHALL offer `Choose`. Activating it SHALL open a modal confirmation dialog that names the artist and the chosen namesake with its country and life span; Cancel SHALL receive initial focus, and Cancel and Escape SHALL close the dialog without a change. On confirmation the screen SHALL call ArtistService.CorrectMbid with the artist's id and the namesake's MBID.

#### Scenario: Current MBID chosen

- **WHEN** the admin chooses the namesake labelled `Current` and confirms
- **THEN** ArtistService.CorrectMbid is called with the current MBID and the artist leaves the list

#### Scenario: Cancelled

- **WHEN** the admin activates `Choose` and then presses Escape
- **THEN** the dialog closes and no call is made

### Requirement: The screen shows the outcome of choosing a namesake's MBID

When the ArtistService.CorrectMbid call that `Choose` makes succeeds, the artist SHALL leave the list and the screen SHALL show `<artist name> is verified.` with the name the call returned. When the call fails with AlreadyExists, the screen SHALL show `Another artist already has this MBID.` and keep the artist listed; on any other failure, `The MBID could not be set. Try again.`

#### Scenario: Namesake chosen

- **WHEN** the admin chooses the Japanese band and confirms
- **THEN** ArtistService.CorrectMbid is called with its MBID, the artist leaves the list and the screen shows `Penthouse is verified.`

#### Scenario: MBID already held

- **WHEN** ArtistService.CorrectMbid fails with AlreadyExists
- **THEN** the screen shows `Another artist already has this MBID.` and the artist stays listed

### Requirement: An admin can enter an MBID the namesakes do not include

Below the namesakes of the selected artist, the screen SHALL offer an `MBID` field and `Set MBID`, for an artist whose right MBID the name search does not find (the catalog records it under another spelling, or no namesake is listed). The screen SHALL refuse a value that is not a UUID of 36 characters with `Enter an MBID of 36 characters.` and make no call.

#### Scenario: Malformed MBID entered

- **WHEN** the admin enters `abc` and activates `Set MBID`
- **THEN** the screen shows `Enter an MBID of 36 characters.` and makes no call

### Requirement: Set MBID confirms and then sets the entered MBID

When the value in the `MBID` field is a UUID of 36 characters, `Set MBID` SHALL open the same modal confirmation as `Choose`, naming the artist and the entered MBID, and on confirmation call ArtistService.CorrectMbid with it; success and AlreadyExists are shown as for `Choose`. When that call fails with NotFound, the screen SHALL show `The music catalog has no artist with this MBID.` and keep the artist listed.

#### Scenario: MBID entered for an artist without namesakes

- **WHEN** the selected artist has no namesake listed and the admin enters an MBID the catalog knows and confirms
- **THEN** ArtistService.CorrectMbid is called with that MBID, the artist leaves the list and the screen shows `<artist name> is verified.`

#### Scenario: MBID unknown to the catalog

- **WHEN** ArtistService.CorrectMbid fails with NotFound for the entered MBID
- **THEN** the screen shows `The music catalog has no artist with this MBID.` and the artist stays listed
