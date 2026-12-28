## Context

The job `venue-coordinates-refresh` runs daily at 04:00 Japan time. It calls `VenueUseCase.RefreshCoordinates`, which reads the coordinates of each due Venue from Google Places (Place Details) and, on NotFound, calls `SetCoordinates(nil)`. `ListCoordinatesDue` lists every Venue with a place id and no coordinates, so such a Venue comes back every day.

Checked in production on 2026-12-28, read-only:

- 946 Venues have a place id. One of them has no coordinates: `019e3939-151b-7bcd-962a-e1e4b4ed9071`, listed as 大和工業アリーナ姫路(姫路市立中央体育館), JP-28.
- Google answers 404 for its place id `ChIJPQFmIQDhVDURKiMoMGQVykQ` and names no successor (`movedPlaceId`).
- A Text Search for the listed name with the prefecture returns 大和工業アリーナ姫路 (`ChIJR08ZXwDhVDUR08-4S6zh5jA`) first. No Venue holds that id.
- The Venue has two Events, both past. The map link is a search URL built from the name, so it works.

Google says about a stored place id that became obsolete: "To refresh results in the event of an obsolete place ID, store the original request that returned each place ID and re-issue the request as needed" ([Place IDs](https://developers.google.com/maps/documentation/places/web-service/place-id)). The original request of a discovered Venue was a Text Search for its listed name and admin area, and both are stored.

## Goals / Non-Goals

**Goals:**

- A dead place id is asked for once, then replaced or removed.
- One rule for choosing a venue's place, shared with concert discovery.

**Non-Goals:**

- Merging two Venues that turn out to be one place.
- Storing the newer place id that Google may return for an id that still works. The run reads each place at least every 20 days or so, and an id that stops working is replaced by this change.

## Decisions

### 1. Pick the place with `entity.SelectVenuePlace`

The owner chose this on 2026-12-28. Among the places in the Venue's admin area it takes the first one with the listed name, otherwise the most relevant. Discovery chooses the place of a new Venue the same way, so there is no second rule.

Alternative: accept only a place with the same name. It is stricter, but the Venue above would lose its place id, because its listed name carries the former name in parentheses. The next concert listed as 大和工業アリーナ姫路 would then create a second Venue.

### 2. Read the picked place's coordinates with Place Details

The search result carries a location too. The run still reads the coordinates through `GetPlaceCoordinates`, as discovery does when it creates a Venue: it gives the fetch time the 28-day limit needs, and it shows that the new place id works before it is stored.

### 3. One write replaces place id and coordinates

`VenueRepository.ReplacePlace(ctx, venueID, place)` is one `UPDATE` of `google_place_id`, `latitude`, `longitude` and `coordinates_fetch_time`; a nil place sets all four to NULL. A Venue is therefore never stored with the coordinates of another place.

No row is locked and no check runs before the write. The unique index `idx_venues_google_place_id` refuses an id another Venue holds, also one stored a moment earlier by discovery, and the repository returns that as AlreadyExists. `BackfillPlaceID` writes only where the place id is NULL, so it cannot overwrite the job's result.

`SetCoordinates` loses its nil case, which nothing uses any more.

### 4. The search port joins `VenueUseCase`

`NewVenueUseCase` gets the existing `entity.VenuePlaceSearcher`, which the Google `PlaceSearcher` implements. The job builds it from the client it already has.

### 5. Grants

The role `venue_coordinates_refresh` may update only the three coordinate columns. The new code also updates `google_place_id`, and the searcher reads the Area tables to tell a place's prefecture. A migration grants exactly the statements that `internal/testutil/dbprivilege` names. Migrations are applied on merge, before the release, so the new image finds its grants.

### 6. Report what the run did

The requirement "Report each replaced or removed place" is realized by the fields `venues_replaced` and `venues_removed` of the job's result log and by one INFO entry per Venue. `ReplacePlace` overwrites the old place id, so that entry is the only record of it and what a wrong replacement is set back from.

### 7. Release and approval

- **Preview:** no. No screen changes, and the preview does not run jobs.
- **Approval before archive:** no. The change rewrites the place of one Venue today, the result is known beforehand and checked in production (task 1.5), and a wrong place can be set back from the log entry.

### 8. Diagram for the Purpose of `refresh-coordinates`

With this change the spec names seven behaviors, so its Purpose needs the diagram below. The Purpose is edited in the main spec with the archive (task 2.1).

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

## Risks / Trade-offs

- [No place has the listed name, and the most relevant one in the prefecture is another building] → The Venue shows a wrong location. Discovery accepts the same risk; the log entry of decision 6 shows the replacement.
- [Google answers 404 for many working ids by mistake] → Each Venue is searched again and normally gets the same or a working id back. One that finds nothing loses its id, and the next discovery of a concert under its listed name gives it one.
- [A Venue an Organizer saved loses its place and has no listed venue name] → Nothing finds that Venue again, and the next concert at the place creates a second Venue. Keeping the dead place id has the same result, because a discovery or a member then brings the new place id. The search by the Venue's name is what makes this rarer. Production has no Organizer yet.
- [Two Venues are the same place] → The one with the dead id ends without a place and both remain, as they do today.

## Migration Plan

1. Merge the backend PR: the migration with the grants applies at once and changes nothing for the running job.
2. Release. The next run replaces the place of the one affected Venue.
3. Rollback: the previous image works with the extra grants.
