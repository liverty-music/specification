## Context

The job `venue-coordinates-refresh` runs daily at 04:00 Japan time. It calls `VenueUseCase.RefreshCoordinates`, which reads the coordinates of each due Venue from Google Places (Place Details) and, on NotFound, calls `SetCoordinates(nil)`. `ListCoordinatesDue` lists every Venue with a place id and no coordinates, so such a Venue comes back every day.

Checked in production on 2026-12-28, read-only:

- 946 Venues have a place id. One of them has no coordinates: `019e3939-151b-7bcd-962a-e1e4b4ed9071`, listed as 大和工業アリーナ姫路(姫路市立中央体育館), JP-28.
- Google answers 404 for its place id `ChIJPQFmIQDhVDURKiMoMGQVykQ` and names no successor (`movedPlaceId`).
- A Text Search for the listed name with the prefecture returns 大和工業アリーナ姫路 (`ChIJR08ZXwDhVDUR08-4S6zh5jA`) first. No Venue holds that id.
- The Venue has two Events, both past. The map link is a search URL built from the name, so it works.

Google says about a stored place id that became obsolete: "To refresh results in the event of an obsolete place ID, store the original request that returned each place ID and re-issue the request as needed" ([Place IDs](https://developers.google.com/maps/documentation/places/web-service/place-id)). The original request of a discovered Venue was a Text Search for its listed name and admin area, and both are stored.

How often a doubtful place is picked was measured on 2026-12-28: a Text Search for each of the 60 Venues that discovery created in the last 14 days. For 30 of them no returned place had the listed name. Most first results were right under another spelling (大分club SPOT and club SPOT), but some were not: Wind Creek Bethlehem gives Wind Creek Boulevard, a street, and 長崎アストロスペース gives ホンダ楽器. The search returned no place at all for 2 of the 30. The Venues come in bursts, one batch per tour: 17 of them in one minute on 2026-12-18.

## Goals / Non-Goals

**Goals:**

- A dead place id is asked for once, then replaced or removed.
- One rule for choosing a venue's place, shared with concert discovery.
- An admin hears of every doubtful place when it is stored, and can correct it.

**Non-Goals:**

- Telling admins of an event whose doubtful place is held by a stored Venue already. A Venue's place is reported once, when it is stored; how often an event joins a wrong Venue this way was not measured.
- Checking the 946 places stored before this change. If the share measured above holds, about half do not have the listed name and some are wrong, so a one-time check is worth a task of its own.
- Holding a doubtful place back for review. Half of the new Venues would wait for an admin, and most of them are right.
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

### 7. One WARNING per batch or run raises the Slack message

`entity.SelectVenuePlace` also returns whether the picked place has the listed name, so both usecases judge doubt by the same comparison. Each collects its doubtful Venues and, at the end of the batch or run, logs one WARNING with the fixed message `venue places to check` (a constant next to `usecase.LogKeyResaleWinUnresolved`). It holds, for each Venue, the id, the listed venue name, the admin area, the place id and a Google Maps link made of the listed name and the place id, the number of Venues as `venue_count`, and a text `venues` that lists the listed venue names for the message (the Venue's name when it has no listed one). The place's name is not logged: `create-from-discovered` allows it to be used only to choose the place, and the link shows it.

A new policy "Venue Places To Check" in `monitoring.ts` matches that message in every backend workload and posts to the same channels as the other alerts. It extracts `venue_count` and `venues` as labels, so the message shows both and two batches are two alerts. The model is the policy "Dispute Opened", which also reports a WARNING that is no failure.

One entry per Venue would lose messages: Cloud Monitoring opens at most 2 new alerts a minute and 20 a day for one log-based policy ([quotas](https://docs.cloud.google.com/monitoring/quotas)), and one tour brought 17 Venues in one minute. The text `venues` is cut after the last name that fits in 1,000 characters, because a label value holds at most 1,024; the log entry, which the message links to, holds every Venue.

The create-from-discovered workflow stores a batch in one transaction step, so a batch that fails there leaves no Venue stored and reports none; the WARNING is logged after that step commits. "Batch fails after a Venue was created" applies to `CreateFromDiscovered` run outside the workflow.

Cloud Monitoring documents the 1,024 limit of a label as bytes for log-based metrics and says nothing for log-based alerting (checked 2026-12-28). Measured in production on 2026-12-28 with one test log entry: a `venues` value of 998 characters and 1,908 bytes of Japanese arrived uncut both in the alert's extracted labels and in the Slack message, so the cut at 1,000 characters is enough.

An entry at ERROR would raise the workload's ERROR policy, which means a failure and notifies at most once in 12 hours.

The runbook `docs/runbooks/venue-places-to-check.md` says how to judge a place from its link and how to correct a wrong one: a backend data migration that sets the right place id and removes the coordinates, which the next daily run fills in.

### 8. Release and approval

- **Preview:** no. No screen changes, and the preview does not run jobs.
- **Approval before archive:** no. The change rewrites the place of one Venue today, the result is known beforehand and checked in production (task 3.1), and a wrong place can be set back from the log entry.

### 9. Diagram for the Purpose of `refresh-coordinates`

With this change the spec names seven behaviors, so its Purpose needs the diagram below. The Purpose is edited in the main spec with the archive (task 4.1).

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

- [No place has the listed name, and the most relevant one in the prefecture is another building] → The Venue shows a wrong location. The admins are told at once (decision 7) and correct it by the runbook.
- [Most of the messages are about right places] → About 30 Venues in 14 days, grouped into a few messages. When they are ignored, the comparison of names is what to improve, in one place (Venue, "Same listed venue").
- [Google answers 404 for many working ids by mistake] → Each Venue is searched again and normally gets the same or a working id back. One that finds nothing loses its id, and the next discovery of a concert under its listed name gives it one.
- [A Venue an Organizer saved loses its place and has no listed venue name] → Nothing finds that Venue again, and the next concert at the place creates a second Venue. Keeping the dead place id has the same result, because a discovery or a member then brings the new place id. The search by the Venue's name is what makes this rarer. Production has no Organizer yet.
- [Two Venues are the same place] → The one with the dead id ends without a place and both remain, as they do today.
- [An admin removes a wrong place because no right one can be given] → Discovery can write the same place back with the next concert on a new date under that listed name (`BackfillPlaceID` writes where the place id is NULL). The admins are told again, and the runbook says to clear it again. Keeping a Venue without a place needs a state of its own, which this change does not add.

## Migration Plan

1. Merge the alert policy and run the production `pulumi up`. It matches nothing yet.
2. Merge the backend PR: the migration with the grants applies at once and changes nothing for the running job.
3. Release. The next run replaces the place of the one affected Venue, and the first Slack message arrives.
4. Rollback: the previous image works with the extra grants.

## Production Check

Released as backend v1.200.0 and checked on 2026-12-28 (task 3.1). A manual run replaced the place of Venue `019e3939-151b-7bcd-962a-e1e4b4ed9071` with `ChIJR08ZXwDhVDUR08-4S6zh5jA` (34.8222093, 134.672559) with no refused statement. The alert "Venue Places To Check" opened at 03:53:31 UTC, about a minute after the WARNING, and the owner confirmed the Slack message. A second run listed no due Venue and raised no new alert.
