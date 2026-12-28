## Context

See proposal.md, "Why". Read on 2026-12-26 at backend `ca6db82c`; production was read the same day, read-only.

| Premise | Evidence |
|---|---|
| Two Events for one concert are allowed on purpose: the unique index leaves DRAFT rows out, and an unknown start time differs from every known one | `schema.sql`, `uq_events_natural_key ... NULLS NOT DISTINCT WHERE publish_state IS DISTINCT FROM 'DRAFT'` |
| Publishing onto a discovered Event deletes the DRAFT row, and its TicketStocks go by `ON DELETE CASCADE` | `rdb/series_events_repo.go` `publishDraft`; foreign key of `ticket_stocks` |
| Production has 2,367 Events, all discovered, 842 without a start time; 0 Organizers, first-party Events, TicketStocks and Orders; 30 TicketJourneys | counted |
| 28 pairs of Events share a Venue and date: 3 of a known and an unknown start, each one concert found for two Artists; 25 of two known starts, 18 of them stored by one search (real two-show days), 7 by different searches (about 6 of them one concert) | read pair by pair |
| 25 pairs have one Artist on one date at two Venues; nearly all are one concert. 7 were stored after the merge change of 2026-11-28, all without a start time | read pair by pair |
| No pair at one Venue and date was two unrelated concerts | 0 of 28 |
| No sale can be created for a DRAFT Event, so an EventDraft never has a TicketSale | `usecase/ticket-sale/create`: every event is PUBLISHED |
| 7 to 20 ConcertCandidates are staged a month | counted September to December |
| The exclusion constraint of decision 2 behaves as described, beside the old index too, and Atlas shows no drift | experiment on PostgreSQL 18, 2026-12-26 |
| A new Organizer adopts an existing Organization of the same short name | `usecase/organizer_uc.go` `createOrganization` |

## Goals / Non-Goals

**Goals:** make a second Event for one performance impossible in the database, so that no code has to join two later; keep everything attached to an Event through its whole life; leave no moment in `Organizer.Delete` at which a blocker can appear.

**Non-Goals:**
- **Duplicate Venues.** 31 pairs of Venues lie at nearly the same coordinates. They cause most of the pairs of one Artist at two Venues. This change stops new Events there without evidence; joining the Venues is a change of its own.
- Optimistic locking of Series edits: liverty-music/specification#1659.
- Two kinds of a real duplicate stay possible: the start time or the Venue is wrong and the member chooses 別の公演です, or an admin publishes another show by mistake. The admin merge is for these.

## Decisions

### 1. One row in `events`, with the Organizer's details in columns of the same row

| Column of `events` | Meaning |
|---|---|
| `series_id` (now nullable), `local_start_time`, `local_open_time`, `listed_venue_name`, `per_account_limit` | what fans see. `series_id` is set exactly when the Event is in the catalog |
| `draft_series_id`, `draft_local_start_time`, `draft_local_open_time`, `draft_listed_venue_name`, `draft_per_account_limit` | the EventDraft. `draft_series_id` is set exactly when there is one |
| `publish_state` | NULL, PUBLISHED or CANCELLED. DRAFT is no longer stored; it is what the Organizer API answers for an Event with an EventDraft |

`event_draft_artists (event_id, artist_id)` holds the EventDraft's performers. CHECKs: one of the two Series is set; an EventDraft excludes a `publish_state`; the draft columns are empty without `draft_series_id`.

Every fan query joins `events.series_id` to `series`, so an Event only its Organizer knows drops out of all of them without a new condition. Code for Organizers reads `COALESCE(draft_series_id, series_id)`.

**The name EventDraft is new.** The proto already has a request message of this name with the same fields; the entity gives it a definition.

**Rejected:**
- *EventDraft in a table of its own.* Cleaner to look at, but the constraint of decision 2 needs both start times in one row.
- *What discovery found in a table of its own.* Every fan query would need another join.
- *Two rows and a link between them.* That is today's problem with a better merge.

### 2. An exclusion constraint instead of the unique index

```sql
EXCLUDE USING gist (
  venue_id WITH =, local_event_date WITH =,
  (/* COALESCE(draft_local_start_time, local_start_time) as an int4range of one second;
      the whole number line when it is NULL */) WITH &&)
```

An unknown start time overlaps every start time of the day. A unique index cannot say that. The constraint also covers CANCELLED rows; without them, discovery would store a cancelled concert again. It needs the extension `btree_gist`, created by the migration as `pg_trgm` was, and by `scripts/atlas-dev.sh`.

The constraint is `DEFERRABLE INITIALLY IMMEDIATE`: `Series.Update` defers it to the end of its transaction, so that two dates of one day can trade their start times; every other write is checked at once.

A violation (SQLSTATE 23P01) becomes FailedPrecondition in Series.CreateDraft, Series.Update and Concert.SetEventVenueAndTimes, and Unavailable in Concert.Create, whose workflow then decides again.

**The cost:** while a discovered Event has no start time, nobody can store another concert at that Venue and date. A member whose concert really is another one has to wait until the start time is known, or an admin deletes the discovered Event, which takes it from the fans who track it. This occurred in 0 of the 28 pairs. The alternative, letting the member override, brings back the two rows.

### 3. The member says which concert it is

The editor reads `rpc.organizer.concert.v1.ConcertService.ListByPlace(place_id, local_date)` and sends the answer as `EventDraft.discovered_event_id` in `SeriesService` Create and Update. The server never guesses: when a date overlaps an Event and does not name it, the save fails.

| Shown | Read from |
|---|---|
| title, performers, start time in the question | `ConcertService.ListByPlace`: `series`, `artists`, `concerts` |
| venue and date fixed, "fans already see this" | `Event.in_catalog` (new) in the answers of `SeriesService` |
| whether `Publish as another show` is offered | `DuplicateConflict.separate_show_possible` (new) |
| the Concerts to merge with | `ConcertService.ListMergeTargets` |

The event's name in the request is an id the member chose from a list the server gave, and the server checks the Event's Venue, date and state again under the lock.

### 4. One merge

`Concert.Merge` is used by Series.Update and by the admin. It moves performers, TicketJourneys with `status_set_by`, TicketSale links, the EventDraft, TicketStocks and Scanners. A test reads every foreign key to `events` from the database catalog and fails when Merge neither moves nor refuses the table, so a table added later cannot be forgotten. `publishDraft`, `takeNewSlot`, `checkSlot`, `ClaimSlotPlan` and `SlotHolder` are deleted.

A discovered Series may be left with a TicketSale and no Event when its last Event is merged into a PUBLISHED or CANCELLED Event. That is allowed: the discovered sale describes a concert the Organizer now sells, and refusing would keep the member from correcting a start time. Concert.Delete leaves the same state. A target that is not in the catalog joins the source's Series instead, so that Series keeps an Event and its sales.

Discarding an EventDraft never merges. When the Event without it would overlap another one, the Event takes the EventDraft's start time. **Rejected:** merging it into the other Event. The merge can be refused, which would block Organizer.Delete, and a cancelled or removed target would take the discovered concert with it.

Discovery no longer merges: an Event without a start time is alone at its Venue on its date, so there is nothing to merge it with.

### 5. Discovery: one question instead of nine rules

`decideFoundEvent` asks in this order:

1. Is it the same concert as an Event here? Then store it there.
2. Is there another Event here, or of the Artist on this date? Then publish it only when the same search listed both, and stage it otherwise.
3. Publish it.

Found while implementing: "the same search listed both" is evidence only for two different start times, because an Artist plays once at a time, and an Event takes one start time of a batch. Without these two conditions one search that names a hall twice would publish two Events, and a second show found beside a prepared Event without a start time would be dropped.

For question 2, `FilterNewSeries` keeps a known event when a new one shares its date. SearchNewConcerts therefore drops events under review and rejected listings first; otherwise a listing under review would start a batch every day.

More ConcertCandidates reach the admin: about 8 a month more, estimated from the 7 and 25 pairs above, beside the 7 to 20 of today.

### 6. Adopting a candidate records the replaced listing

When an admin accepts a corrected start time, sources may go on listing the old one. The old listing is recorded in the RejectedConcert, which already keeps "the same listing" from being staged. **Rejected:** a column "other listed start times" on Event, which would be a second way to say the same.

### 7. `Organizer.Delete` is a workflow whose first step removes every blocker

Workflow `delete-organizer`, on the queue `in-order` by Organizer; the RPC waits 8 seconds (`awaitForCaller`).

| Step | Kind | Locks |
|---|---|---|
| Organizer.RemoveSeries | one transaction | Organizer, then what `eventRemovalLockQueries` locks today (Series, users, stocks, Checkouts, entries, Orders, Tickets, Events) |
| SeriesImage files | object storage | none |
| Organization.Delete | identity provider | none |
| Organizer.Delete | one transaction | Organizer |

RemoveSeries checks and deletes under the locks that Checkout.Commit, LotteryEntry.Create and the TicketStock changes take, so a purchase is either seen by the check or finds no Event. A refusal is the result of the workflow, not its failure, so nobody is alerted. A call with a new workflow id repeats a deletion that ended with an error.

**No new Organizer status**, although `close-check-write-gaps` expected one. A status "deleting" would keep purchases out between the check and the removal. With both in one transaction there is no "between". A deactivated Organizer without Series is the state a deletion leaves when it stops, and Delete is offered for it already.

**The permission to delete an Organization moves to the workflow worker.** Only the worker runs workflows, so Organization.Delete, which the admin console API called until now, is its step. The identity service's allowlist for the worker gains `OrganizationService/Get` and `Delete`, and the admin console API's loses `Delete` (it keeps `Get`, which Create and the short name lookup use), so one process besides the identity service can still delete an Organization. The worker is still refused Create, Provision and DeactivateIdentities. The cost: the worker also reads external data, and a worker that is taken over could delete any Organization. The NetworkPolicy already lets the worker reach the identity service.

**Release order.** During the rollout a former admin console API pod still calls Delete on the identity service and is refused once the new identity service serves it; calling Delete again from the new pod completes the deletion. Production had no Organizer on 2026-12-26, so no deletion can run then.

The Organizer row goes last because a new Organizer adopts an Organization that has its short name; if the name were free earlier, the new Organizer could adopt the Organization that is about to be removed.

### 8. Writes that check first

| Write | Locks | Why nothing slips through |
|---|---|---|
| Series.CreateDraft, Series.Update naming a discovered Event | Organizer's Series (as today); the Series of the named Event without waiting; the Event | discovery, admin merge and another Organizer lock the same Event; the update carries `draft_series_id IS NULL AND publish_state IS NULL` |
| any new or changed Venue, date or start time | none more | the constraint decides |
| Concert.Merge | both Series (without waiting), stocks, both Events by id | TicketStock changes lock Series and stock; a TicketJourney write takes a key lock on the Event |
| Series.PublishEvents | Series, Events | as today |

The lock order in backend `AGENTS.md` stays. The sibling change `keep-resale-clear-of-admission` keeps it too.

## Released schema

v0.136.0 (specification#1680): `protocolbuffers/go v1.36.12-20261226094346-cae44dee4c27.2`, `connectrpc/go v2.2.0-20261226094346-cae44dee4c27.1`, `bufbuild/es 2.17.0-20261226094346-cae44dee4c27.1`. It also holds v0.135.0 of `keep-resale-clear-of-admission` (`REJECTED_SCAN_REASON_BEING_SOLD`), so a repository that upgrades compiles against that addition too.

What the proto comments ask of the implementation beyond the specs' wording:

- `Event.in_catalog` is a plain bool, so every response that carries an Event sets it, the fan and admin APIs too (always true there).
- In the organizer API's responses an Event with an EventDraft is DRAFT, with the EventDraft's `series_id`, times, listed venue name and per-account limit; elsewhere a discovered Event keeps `PUBLISH_STATE_UNSPECIFIED`.
- `SeriesService.Create` and `Update` answer UNAVAILABLE when another change was writing the records of a named discovered Event.

## Preview and approval

- **Preview: no.** The organizer and admin consoles have no preview hostname. The fan app does not change. Playwright runs both consoles against fixtures.
- **Approval before archive: yes.** The change rewrites stored data and alters two consoles.

## Risks / Trade-offs

- **A listing is published late because it waits for an admin.** → Only a second concert of one day waits.
- **A wrong merge in production.** → Every pair is checked against the official page and listed in the pull request before the migration. Point-in-time recovery is on. The pull request names no user.
- **A lost organizer query reads `series_id` only.** → Repository contract tests run each organizer read and write with a discovered Event being prepared, and with an Event only the Organizer knows.
- **Grants.** `organizer-console-api` needs rights on `event_draft_artists`. The least-privilege change may edit the same grants; the later one merges.
- **Overlapping specs.** `keep-resale-clear-of-admission` changes another requirement of `route/event`. The change archived second merges the text.

## Migration Plan

1. **Migration 1 (expand):** `btree_gist`, nullable `series_id`, the draft columns, `event_draft_artists`, grants. The old backend goes on working: it writes no draft column.
2. **Backend release.** Until step 3, the old index still counts an Event only its Organizer knows as one without a start time, so two of them on one day at one Venue are refused. No Organizer exists that could notice.
3. **Migration 2 (contract), after the release runs everywhere:** merge the verified duplicates by id; add the exclusion constraint; drop `uq_events_natural_key`; narrow the CHECK of `publish_state`; drop `_merge_same_concerts_backup` (108 rows, read by nothing). `lock_timeout` is 5 seconds. Adding the constraint locks `events` while it reads 2,367 rows.

The migration stops when a row it does not know breaks the constraint; the pair is then checked and added.

**Rollback:** before step 3, release the former backend. After it, the former backend fails when it stores an Event without a start time beside another; it is not a rollback target, and errors are fixed forward.

## Findings while implementing the backend

- `SeriesRepository.Update` locks the TicketStocks of every Event of the Series before the events. A save that moves a PUBLISHED Event onto a discovered one deadlocked with a purchase when it locked only the stocks of the drafts.
- Until migration 2 runs, the former unique index also refuses two Events only their Organizer knows at one Venue on one date without a start time.
- backend v1.197.0 (backend#1145) is in production; `atlasmigration/backend-migration` reports `20261226150000` applied.
- Of the 25 pairs of one Artist on one date at two Venues, 17 were one concert and are merged by migration 3 (backend#1156, applied to production on 2026-12-27: 2,394 → 2,377 Events, TicketJourneys still 30, none of the 17 left). Where the official page named a Venue stored by a search of its own, the concert left the other search's tour Series.
- Eight pairs stay two Events, all past: they could not be confirmed on an official page, neither Venue was the named one (two Xzibit dates), or they are two real shows. backend#1156 lists them.
- backend v1.199.0 runs in production in every backend Deployment and CronJob.
- Daily discovery after migrations 2 and 3 (`concert-discovery-app-29972700`, 2026-12-27 09:00 UTC): 159 Artists, no failure. It searched no Artist, so it says nothing about the new rules. The run at 02:05 UTC, on v1.197.0, ran 20 `search-concerts` and 5 `create-from-discovered`, all successful, and stored 22 Events, none sharing a Venue and date, or an Artist and date, with another.
- Not yet shown in production: a search that finds one of the merged concerts again, as no Artist was searched after backend#1156. Tests cover it, and the pairs can be re-read with the query on Events of one Artist and date at two Venues.

## Findings while implementing the frontend

- A new concert's first date starts with 開場 17:00 and 開演 19:00, which the member did not enter. Kept as they are, a discovered concert's start time could never fill the date, and 別の公演です would be offered against 19:00. The editor therefore empties these untouched prefills when it first shows the question, and fills the date's empty times after この公演です.
- A FailedPrecondition from Create or Update does not say why. The editor reads the discovered concerts again; with no question to answer it says that the venue and date already have a concert, unless a published start time changed, where the message names both causes.
- The concert page had the same publish message about a used slot (`route/concert`), so its requirement is in this change too.

## Verify findings (close out)

Verify against backend `58fd1971` and frontend `59c7c2ce` found no missing requirement. It found one gap in the identity rule and the fixes of tasks.md sections 7 and 8.

**The identity rule counts both start times of an Event.** The first rule compared only the identifying start time, so a discovered Event shown at 13:00 with an EventDraft at 18:00 left room for a second Event at 13:00: fans would see one performance twice. The same gap made `Approve` overwrite a start time fans saw without recording it. The exclusion constraint therefore compares the set of both times (an `int4multirange` of own and draft start time, the whole line when both are unknown), and the two finds return both. Discarding an EventDraft can then meet another Event only when the Event has no start time of its own, which "Discarding keeps what discovery found" already covers. No EventDraft exists in production, so the new constraint cannot be broken by a stored row.

**Backend result (2026-12-28).** backend#1160 (v1.199.3) and cloud-provisioning#970. Before the merge, production held 2,377 events, none with an EventDraft and no pair the new constraint refuses; after it, `ex_events_identity` is valid and counts both start times, and every backend image runs v1.199.3. `fill-event-start-times` leaves a time another Event has unfilled but still fills the open time; a writer that takes the time between the caller's check and the fill leaves the Event without a start time, and the next search that lists the time stages it.
