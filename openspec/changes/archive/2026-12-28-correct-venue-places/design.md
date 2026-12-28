## Context

A discovered Event names its hall only by a listed venue name and an admin area. To find or create its Venue, discovery today (`findOrCreateVenue`, `resolvePlace` in backend) goes through these steps:

1. It sends the text `<listed venue name> <admin area code>` to Google Places Text Search, for example `The Eastern US-GA`.
2. `entity.SelectVenuePlace` picks, among the places in the area, the first with the listed name, otherwise the most relevant one.
3. The Venue is the one holding that place id, else the one with the listed name (which takes the place id when it has none), else a new one.

Every place stored before backend v1.200.0 was checked on 2026-12-28, read-only: the 946 place ids were read with Place Details, and compared with the Venue's listed name, area, Events and their source pages.

| result | Venues |
|---|---|
| the place has the listed name, and is right | 483 |
| the place has another name, and is right (52 of them differ only in punctuation) | 414 |
| right site, but another entry or building of it | 7, of which 5 are corrected; the other 2 are on the same campus as their hall |
| wrong | 42 |

Of the 42 wrong ones, 23 have a listed name that says only a city. The other 19 hold a state, 2 roads, a tram stop, and 15 other buildings, shops, offices or halls, 9 of the 42 with exactly the listed name. `corrections.md` lists them with their evidence.

The search accepts a street because nothing tells it what a hall is: it reads no place type, and falls back to the most relevant result. Google's type data would have told: 24 of the 42 are an area, a road or a stop. The query adds to it: `US-GA` in the text makes Google answer with the state of Georgia.

A correction does not last with these steps. For a removed place, step 3 writes the picked place back. For a corrected one, step 1 can pick the old wrong place again, no Venue holds it any more, and a deleted duplicate is created again.

Google's terms allow the place id to be stored without limit, coordinates for 30 days, and nothing else. No name or address from Google is therefore written in this change, its migration or its page.

## Goals / Non-Goals

**Goals:**

- The search cannot pick a road, a city or a stop.
- A corrected, removed or merged Venue stays so without a flag that somebody has to set.
- Production holds no place known to be wrong.

**Non-Goals:**

- Recognizing every wrong place. A shop or a hall of the same name in another city still looks right to the search. A place without the listed name is reported to the admins when it is stored (`venue-places-to-check.md`); one with the listed name is not.
- Merging Venues that hold two different entries of Google for one hall. Eight such pairs were seen (for example 新潟 LOTS and Niigata LOTS). Both places are right, so nobody is shown a wrong location. Merging them needs a Venue with several place ids.
- Telling two halls of the same name in one admin area apart (House of Blues in Houston and in Dallas). The Venue's identity is the listed name and the area, and the source gives no city.

## Decisions

### 1. The search leaves out areas, roads and stops

`PlaceSearcher.SearchPlace` also asks for `places.types` and drops a place whose types include `political`, `route`, `intersection`, `transit_station`, `transit_stop`, `bus_station`, `bus_stop`, `train_station`, `subway_station`, `light_rail_station`, `tram_stop` or `airport`. The field belongs to the same price class as `places.displayName` and `places.location`, Text Search Pro ([Text Search, field mask](https://developers.google.com/maps/documentation/places/web-service/text-search)), and the type names are those of [Place Types](https://developers.google.com/maps/documentation/places/web-service/place-types). Because the places are dropped inside the search, discovery and the daily refresh get the rule without a change, and the recorded results of a running workflow keep their shape.

Checked against the 946 stored places: it drops 24 of the 42 wrong ones and 1 right one, Pustervik, which is stored as the district around the hall and is corrected here.

Alternatives, measured on the same data:

| rule | wrong places dropped | right places dropped |
|---|---|---|
| areas, roads and stops (chosen) | 24 of 42 | 1 of 904 (Pustervik) |
| also require a hall type when the name differs | 32 | 46 |
| also require that one name contains the other | 33 | 157 |

A dropped right place sends its concert to an admin, so the stricter rules cost more than they prevent.

### 2. The query names the area instead of its code

The text becomes `<listed venue name> <name of the Area>`: the Japanese name for Japan, the English one elsewhere (`The Eastern Georgia`, `郡山#9 福島県`). `SearchPlace` reads the Area by its code; the searcher already uses the Area tables.

Compared on 2026-12-28 with decision 1 applied. For 80 Venues whose place is right (random, 40 in Japan and 40 abroad), the name finds the stored place for 77 and the code for 76. For 43 Venues whose place is wrong or a neighbour of the hall, the name finds the right hall for 9 and the code for 5. The name gains The Eastern, Terminal 5, ell.FITS ALL, Salle La Source, KINTEX Hall 10 and Botaniska Trädgården, and loses Macon Centreplex and Pustervik. For 3 more (Veikkaus, REDSUN, Gonggam Centre) the code finds nothing and the name picks a wrong place without the listed name, which is reported to the admins.

### 3. The listed name comes before the place

`findOrCreateVenue` and the step that looks places up change their order:

```mermaid
flowchart TD
  A[Event with listed venue name and admin area] --> B{Has a Venue with this name<br/>a place id?}
  B -- yes --> U[Use that Venue, search nothing]
  B -- no --> C[Search places and select one]
  C --> D{Is a place selected?}
  D -- no --> S[Stage the Event for an admin]
  D -- yes --> E{Does a Venue with this name exist?}
  E -- no --> G{Does a Venue hold the place id?}
  E -- yes --> F{Has the place the listed name?}
  F -- no --> S
  F -- yes --> G
  G -- yes --> H[Use the holder]
  G -- no --> I[Give the place to the Venue with this name,<br/>or create the Venue]
```

The search text is made only of the name and the area, so searching again for a stored pair cannot tell more than the stored Venue does; it can only return something worse. With this order:

- a **corrected** Venue is found by its name and never searched for again;
- a Venue whose place was **removed** takes only a place that has its listed name, so the old doubtful pick does not return, and its Events are staged until a hall is found;
- a **merged** Venue is found by its other listed venue names (decision 4).

`lookUpPlaces` skips a name whose Venue has a place id, and records the rest as today. `placeEvent` runs in the transaction step and reads the Venue again; when the Venue lost its place in between, the lookup was not recorded and the Event is staged, which is what `errPlaceNotRecorded` already does. A staged Event carries the found Venue's place id, because `concert_candidates` recognizes a repeated Event by artist, date and resolved place id. `Approve` uses the same order; there the admin has seen the place, so a Venue without a place takes it whatever its name.

Alternative: a column that marks a place as decided by an admin, like `artist_official_site.url_decided_by`. It would need a second value for "no place" and a rule in every writer, and it would not help a merged Venue.

### 4. Other listed venue names of a Venue

`venues.other_listed_venue_names TEXT[] NOT NULL DEFAULT '{}'`, as `events` already has. `GetByListedName` matches `listed_venue_name = $1 OR $1 = ANY(other_listed_venue_names)` within the admin area, and prefers the Venue whose own listed name it is. `Create` looks for the name the same way before it inserts, since the unique index covers only the own listed name; discovery stores one batch at a time, so no concurrent insert of the same name slips between the two. Only migrations write the column. A check that a name belongs to one Venue is not enforced by the database; the migration test asserts it for the rows it writes.

### 5. A held place id means one hall, so the Venues are merged

The unique index refuses the right place id when another Venue holds it. The Venue that holds it survives, because then no place id has to change hands. The data migration, for each of the 7 pairs:

1. runs after the file locked `series`, `ticket_journeys`, `events`, `venues` and `concert_candidates` `IN EXCLUSIVE MODE`, all at once with `NOWAIT` and retried, so writes wait until it commits and reads go on. No order of one waiting `LOCK` is safe, because an approval takes the ConcertCandidate before the Series and a Series delete the other way round. Row locks, tried first, left rows stored after them unlocked and could deadlock with a writer that holds a Series;
2. merges Events that are the same concert, as `20261128151800_merge_same_discovered_concerts.sql` did (performers, ticket journeys and ticket sale links are copied to the older Event);
3. moves the remaining Events to the survivor;
4. adds the deleted Venue's listed name to the survivor's other listed venue names;
5. deletes the Venue. `events.venue_id` is the only foreign key to `venues` and cascades, so this comes last and only when no Event is left.

Leaving the wrong Venue without a place, as the runbook says today, would hide its concerts from "nearby" and keep the hall split: 10 Events are at the 7 Venues.

### 6. The data migration

It is written by hand from `corrections.md`. **It applies to the production database when its pull request is merged.** Each statement names a Venue by id and compares the wrong place id, so a row that changed since is skipped. A Venue whose right place id another Venue took meanwhile is skipped too, because the unique index would otherwise fail the whole migration; it is then a merge (decision 5) and goes into the file before the merge, or into a second migration. It sets `google_place_id` to the right id, or to NULL, and removes the coordinates; the daily run reads new ones. It gives a pending ConcertCandidate that carries a wrong place id the right one, or none.

Every row it changes or deletes is first saved in the table `_correct_venue_places_backup`, as the earlier merge did: Venues, Events with the Venue they were at, their performers, ticket journeys and ticket sale links, and ConcertCandidates. The copy of a Venue leaves out its coordinates and their fetch time, because the terms do not allow keeping them.

### 7. Release and approval

- **Preview:** no. No screen changes, and discovery does not run in the preview.
- **Approval before archive:** yes. The change rewrites stored data. The owner sees the corrected Venues in production before the change is archived.

### 8. Diagrams of the changed usecases

The Purposes of `create-from-discovered` and `approve` hold sequence diagrams that show the old order. They are edited in the main specs with the archive (task 4.1), after the flow in decision 3.

## Risks / Trade-offs

- [A Venue stored with a wrong place that has the listed name, or that an admin judged right by mistake] → It is now used without a new search, so it stays wrong until corrected. Today it stays wrong as well: a place id is never replaced while it works.
- [A removed place that has exactly the listed venue name] → Discovery picks it again and gives it back, and no alert is sent, because only a place with another name is reported (found while writing the runbook, task 3.1). `venue-places-to-check.md` says so and asks for an issue.
- [A concert is listed under a new spelling of a merged Venue's name] → It is searched for. When the search picks the survivor's place, the survivor is used; otherwise a new Venue is created and, if its place has another name, reported to the admins.
- [The hall behind a listed name moves to a new building] → The Venue keeps the old place until Google drops the id or an admin corrects it. Until now it was the same.
- [More Events are staged: names that are only a city, and Venues without a place] → 23 of 975 Venues in the history of the product were named by a city. An admin sees them in the approval queue.
- [Rows changed between the reading and the migration] → Task 2.1 reads them again before the pull request is merged, and task 2.2 lists every row that was skipped.

## Migration Plan

1. Merge the backend pull request with the column and the code, and release it. The column applies on merge and changes nothing for the running version.
2. Check in production that discovery ran with the new version.
3. Merge the data migration. It must come after step 1: the old code would write removed places back and create merged Venues again.
4. Run the job `venue-coordinates-refresh` once and check the result.
5. Rollback: the previous image works with the column. Corrected rows, moved Events and deleted Venues are set back from `_correct_venue_places_backup` by another data migration.
