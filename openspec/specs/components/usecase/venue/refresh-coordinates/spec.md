# components/usecase/venue/refresh-coordinates Specification

## Purpose
VenueUseCase.RefreshCoordinates keeps each Venue's coordinates, which are a cache of the map catalog, no older than the catalog's terms allow: once a day it reads again the coordinates that are missing or older than 20 days and removes every coordinate older than 28 days. When the catalog no longer has a Venue's place, it looks the place up again, replaces it or removes it, and tells the admins of places that may be wrong.

```mermaid
sequenceDiagram
    autonumber
    participant UC as VenueUseCase.RefreshCoordinates
    participant Venue
    UC->>Venue: ListCoordinatesDue
    loop each listed Venue
        UC->>Venue: GetPlaceCoordinates
        alt coordinates returned
            UC->>Venue: SetCoordinates
        else the catalog no longer has the place
            UC->>Venue: SearchPlace
            UC->>Venue: SelectPlace
            opt a place is picked
                UC->>Venue: GetPlaceCoordinates (picked place)
            end
            UC->>Venue: ReplacePlace (picked place, or none)
        end
    end
    UC->>Venue: ClearExpiredCoordinates
```

## Requirements

### Requirement: Refresh due coordinates, then remove expired ones

RefreshCoordinates SHALL take the instant the run starts and list the Venues due for a refresh at that instant (Venue.ListCoordinatesDue) with a maximum count of 1,000. After refreshing the listed Venues, and also when listing failed, RefreshCoordinates SHALL remove every coordinate fetched more than 28 days before the run's start (Venue.ClearExpiredCoordinates).

#### Scenario: More than 1,000 due
- **WHEN** 1,200 Venues are due at the run's start
- **THEN** the 1,000 listed first are refreshed and the other 200 are left for a later run

### Requirement: Each due Venue gets the coordinates of its place

For each Venue listed as due for a refresh, one at a time, RefreshCoordinates SHALL read the place's coordinates by its place id from the map catalog (Venue.GetPlaceCoordinates) and, when coordinates are returned, store them with the time they were read (Venue.SetCoordinates).

#### Scenario: Coordinates refreshed
- **WHEN** a Venue's coordinates were fetched 21 days before the run and the map catalog returns its place's coordinates
- **THEN** the Venue holds the coordinates just read, with the time they were read, and keeps its place id, name, admin area and time zone

### Requirement: A listed Venue without new coordinates is looked up or left as is

For each listed Venue, on reading its place's coordinates (Venue.GetPlaceCoordinates), RefreshCoordinates SHALL:

- when the map catalog has no such place (NotFound), look the Venue's place up again;
- when the place has no coordinates, or on any other failure, leave the Venue unchanged and continue with the next Venue.

#### Scenario: Place no longer exists
- **WHEN** the map catalog has no place with a listed Venue's place id and a search for the Venue finds no place
- **THEN** the Venue's place id and coordinates are removed and the run succeeds

### Requirement: A failed refresh run fails after doing the rest

RefreshCoordinates SHALL fail when listing, removing expired coordinates or refreshing any Venue failed, after doing the rest. A place the map catalog does not have is not a failure.

#### Scenario: Catalog down for the whole run
- **WHEN** every read from the map catalog fails with Unavailable, one Venue's coordinates were fetched 31 days before the run and another's 25 days before
- **THEN** the first Venue's coordinates are removed, the second's are kept, and the run fails

### Requirement: RefreshCoordinates runs daily

Once a day at 04:00 Japan time, RefreshCoordinates SHALL run with the run's start as its instant. A failed run is not repeated the same day; the coordinates it could not refresh are listed again by the next day's run.

#### Scenario: Daily run
- **WHEN** it is 04:00 Japan time
- **THEN** RefreshCoordinates runs once with that instant

#### Scenario: Retried the next day
- **WHEN** a run fails to read the coordinates of a Venue whose coordinates were fetched 21 days before it
- **THEN** the next day's run lists that Venue again and keeps its coordinates until they are more than 28 days old

### Requirement: Look a lost place up again

When the map catalog no longer has a Venue's place, RefreshCoordinates SHALL search for it by the Venue's listed venue name, or its name when it has none, and its admin area (Venue.SearchPlace), pick a place (Venue.SelectPlace), read the picked place's coordinates (Venue.GetPlaceCoordinates) and give the Venue that place with them (Venue.ReplacePlace). When any of these fails, except as "Remove a lost place without a replacement" states, the Venue SHALL stay unchanged.

#### Scenario: Place found again under a new place id
- **WHEN** the map catalog has no place with the place id of the Venue listed as "大和工業アリーナ姫路(姫路市立中央体育館)" in JP-28, and the search finds "大和工業アリーナ姫路" in JP-28 with another place id and coordinates
- **THEN** the Venue holds that place id and its coordinates with the time they were read, and keeps its name and listed venue name

#### Scenario: Picked place without coordinates
- **WHEN** the search finds a place for which the map catalog gives no coordinates
- **THEN** the Venue holds its place id and no coordinates

#### Scenario: Venue without a listed venue name
- **WHEN** the Venue whose place is lost has no listed venue name
- **THEN** the search uses the Venue's name

#### Scenario: Search unavailable
- **WHEN** the search fails with Unavailable
- **THEN** the Venue keeps its place id and coordinates, the run fails, and the next day's run looks the place up again

### Requirement: Remove a lost place without a replacement

RefreshCoordinates SHALL remove a Venue's lost place (Venue.ReplacePlace with no place) when no place is picked, when the map catalog does not have the picked place either (NotFound), or when another Venue holds the picked place (AlreadyExists). It SHALL NOT merge the two Venues.

#### Scenario: Only places elsewhere found
- **WHEN** the search for a Venue in JP-28 finds only places in other prefectures
- **THEN** the Venue's place id and coordinates are removed

#### Scenario: Picked place is lost too
- **WHEN** the map catalog has no place with the picked place id either
- **THEN** the Venue's place id and coordinates are removed

#### Scenario: Picked place held by another venue
- **WHEN** another Venue holds the picked place id
- **THEN** the lost place id and coordinates are removed, the other Venue is unchanged, and both Venues remain

### Requirement: Report each replaced or removed place

For each Venue whose place it replaced or removed, RefreshCoordinates SHALL log one entry naming the Venue, the lost place id and, when the place was replaced, the new place id, because the Venue no longer holds the lost one. The run's result SHALL count replaced and removed places separately.

#### Scenario: Replacement reported
- **WHEN** a run replaces the place id P1 of a Venue with P2
- **THEN** the log has one entry naming the Venue, P1 and P2, and the run's result counts 1 replaced and 0 removed places

#### Scenario: Removal reported
- **WHEN** a run removes the place id P1 of a Venue
- **THEN** the log has one entry naming the Venue and P1 and no new place id, and the run's result counts 0 replaced and 1 removed place

### Requirement: Admins are told of places that may be wrong

When a run replaced a Venue's place with one that does not have the listed name (Venue.SelectPlace), or removed a Venue's place, RefreshCoordinates SHALL tell the admins within 10 minutes after the run, whether it succeeded or failed: once for the run, with the number of such Venues and as many of the names they were searched by as fit whole in 1,000 characters. The log SHALL hold each one's name, admin area and, when it has one, new place id.

#### Scenario: Replaced by a place picked by relevance
- **WHEN** a run replaces the place of the Venue listed as "大和工業アリーナ姫路(姫路市立中央体育館)" with the place "大和工業アリーナ姫路"
- **THEN** the admins are told once, with that listed venue name, and the log holds it with JP-28 and the new place id

#### Scenario: Place removed without a replacement
- **WHEN** a run removes the places of two Venues
- **THEN** the admins are told once, about both Venues

#### Scenario: Replaced by a place with the listed name
- **WHEN** a run replaces the place of a Venue with one that has the listed name, and changes no other place
- **THEN** the admins are not told anything

#### Scenario: Venue without a listed venue name reported
- **WHEN** a run removes the place of a Venue that has no listed venue name
- **THEN** the admins are told with the Venue's name
