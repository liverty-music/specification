## Context

Production was read on 2026-12-28 and 2026-12-29 (read-only).

- Of 31 pairs of Venues within about 50 m and the like-named pairs without coordinates, eight are one hall (table in decision 4). The others are neighbouring halls, or a building and one hall in it.
- Six of the eight pairs have two place ids, because the map catalog lists the hall twice. The pair in Cologne has none, and the pair in Nagoya differs by one character.
- `VenueRepository.GetByListedName` compares the exact name in SQL, although every other comparison uses `entity.ListedVenueKey`. By that key exactly two pairs of Venues in one admin area are the same today, and both are among the eight: the new lookup joins no two halls that are different.
- NFKC, which `NormalizeVenueName` applies, turns the block Kangxi Radicals (U+2F00 to U+2FD5) into ideographs, but not most of CJK Radicals Supplement (U+2E80 to U+2EF3). "⺠" (U+2EA0) and "⻘" (U+2ED8) are in the second block. 4 Venues, 8 Events, 1 ConcertCandidate and 1 RejectedConcert have such a name.
- `SameTourTitle` does not use NFKC, so it changes neither block. Two Series titles hold Kangxi radicals. No Artist name holds a radical.
- The largest admin area has 64 Venues.

## Goals / Non-Goals

**Goals:** the eight halls are one Venue each; a Venue is found under every spelling "Same listed venue" allows; both hold when discoveries run at once.

**Non-Goals:**

- Merging a building with a hall in it (ロームシアター京都 and its メインホール, 福井フェニックスプラザ and エルピス 大ホール, アクトシティ浜松 and its 大ホール, Aichi Sky Expo and its ホールA, Hard Rock Hotel & Casino Tulsa and Hard Rock Live). A source that names only the building does not say which hall.
- Several place ids for one Venue. After a merge the hall is found by name before any place is searched, so the second place id is not needed.
- Joining names that differ in wording. No rule can tell "SGCホール有明" and "SGC HALL ARIAKE" from two different halls.

## Decisions

### 1. The lookup compares names in Go, not in SQL

`GetByListedName` reads the Venues of the admin area and picks the match with `entity.ListedVenueKey`. The choice among them is a pure function of the entity package. The rule then exists once; the area has at most 64 Venues today.

Alternatives: a stored key column with a unique index keeps the rule in Go but has to be recomputed for all rows each time the normalization changes, and an SQL copy of the rule would drift from the Go one.

### 2. Create runs under a lock of the admin area

Without a unique index on the key, two discoveries could each store one spelling. `Create` runs in a transaction that takes `pg_advisory_xact_lock` on the admin area, looks for the Venue again and then inserts, as the Artist and LotteryEntry repositories do for their keys. The unique indexes on the place id and on the exact listed name stay as they are. A Venue whose listed venue name is missing is stored as one without a listed name is today.

### 3. Radicals are replaced from Unicode's own table

One function of the entity package replaces the characters listed in Unicode's `EquivalentUnifiedIdeograph.txt` (blocks CJK Radicals Supplement and Kangxi Radicals). `NormalizeVenueName` and `tourTitleKey` both call it. The table is written into the source with its Unicode version. The CJK Strokes block is left out: a stroke is no character of a name.

### 4. The merges are one data migration

It follows the merge block of `20261228091947_correct_venue_places.sql` (lock, backup rows in `_correct_venue_places_backup`, Events with a shared date merged, other Events moved, names appended, source deleted) with one difference: it compares the stored place ids of both Venues with the ones below and accepts none, since the pair in Cologne has no place. A pair that changed since is skipped with a notice.

The Venue with more Events stays; with equal numbers the older one does.

| Stays | Merged into it |
|---|---|
| SGC HALL ARIAKE `019e3432-cad4-7f31-8f53-8239ca4def13`, place `ChIJWcR0LACJGGARROKMuBq9V1A` | SGCホール有明 `019e7d45-7871-7e86-b31a-e6be29943af2`, place `ChIJ_4bHIQCJGGARx84HZPBrK9Q` |
| 新潟 LOTS `019e782d-6b91-7a1d-9eb3-2a08d9753300`, place `ChIJO1heFJbJ9F8RS1o_iisiak4` | Niigata LOTS `019e3a6a-bbec-79de-b61d-b7f2bf04540e`, place `ChIJgVheFJbJ9F8R51o1EbmSAt0` |
| Niterra日本特殊陶業市民会館 フォレストホール `019e3432-ca0c-7481-989a-625eb9cfbc23`, place `ChIJs5HosIx3A2ARdnz-dMuu9Mo` | the same name with "⺠" `01a10f32-313c-70bc-853d-603c29c5b490`, place `ChIJs1wJR013A2AR4JKEBgLg9VI` |
| 金沢vanvan V4 `01a005f1-9cf9-7610-a8d0-fd2791deb950`, place `ChIJh48SbnQ0-F8RAzunDde7nqo` | vanvanV4 `01a05c39-59ff-7387-b2d1-8fc488d080a8`, place `ChIJCahtbnQ0-F8R9oe4MXglfYE` |
| 大分iichikoグランシアタ `01a05c89-d4be-7120-99b9-051408657256`, place `ChIJh8QSUX2fRjURvGCCSNQnQiA` | iichikoグランシアタ `01a15368-44ec-7580-8810-8d190bdeede7`, place `ChIJD0LGVH2fRjURcoSPvop1PLA` |
| 岡山 IMAGE `01a16b68-0179-78fa-a773-33bb7447648c`, place `ChIJeUPZTzEGVDURD6EownIs0bA` | livehouse IMAGE `01a287b5-a333-754e-9442-1680ebfb53a8`, place `ChIJo9egTzEGVDURPFjnmKTPthc` |
| Coliseo GNP Seguros - Zapopan `01a19678-3c44-7e8e-8349-0a053338fbb9`, place `ChIJe9WJIfCuKIQRCDnKc22Z2U0` | Kygo @ Coliseo GNP Seguros - Zapopan `01a26190-ee78-74df-b73e-265683cd91b9`, place `ChIJWYwgNQCvKIQRHbfHlzB8pWM` |
| BLUE SHELL `01a05c5c-6e60-764d-b1a2-8fa0cc3c7252`, no place | Blue Shell `01a1251d-e9ed-7bad-8782-0eaca65e2807`, no place |

Production was read again on 2026-12-29 after the release of the code (backend v1.206.2), for task 2.1: the sixteen Venues, their place ids and their Events were as above, the names with a radical were the ones counted in Context, and of 970 Venues only the two pairs of Context shared a `ListedVenueKey` within an admin area.

The migration `20261229042503_merge_same_hall_venues.sql` (backend#1190) was applied in production on 2026-12-29 at 10:30:58 UTC. A read after it found all eight merged Venues gone and their Events at the Venues that stay, one Event at Cologne on 2026-12-02 with the start time 21:00, no CJK radical in a name of a Venue, Event or ConcertCandidate, and no two of 974 Venues sharing a `ListedVenueKey` within an admin area. No row was skipped.

The two Events of 2026-12-02 in Cologne become one: the older keeps its id and takes the start time 21:00 of the newer.

The same migration replaces the radicals in the listed names and names of Venues, the listed names (own, other and draft) of Events, and the listed names of ConcertCandidates, after saving each row to the backup. A name that equals the Venue's or Event's own afterwards is dropped from its other listed names. A ConcertCandidate without a place is identified by its exact name, so a discovery between the release and the migration can stage the same concert again under the normalized name. The migration then deletes the older one and keeps the other, which the later discovery wrote.

A RejectedConcert is never changed once written (its spec), so its name keeps the radical. It still suppresses the concert, because it is compared by "Same listed venue".

### 5. Order

The code is released first. If the data were corrected first, a discovery in between could store a name with a radical again.

### 6. How it ships

- **Preview:** none. No screen changes, the preview runs no discovery, and migrations do not go through it.
- **Approval before archive:** needed, because the change rewrites stored data. The owner agreed on 2026-12-29 that the eight pairs are merged in production without a further question; the approval before the archive looks at the result. The owner gave it on 2026-12-29 after a read-only check of the eight Venues in production.

## Risks / Trade-offs

- [A pair is not one hall] → The evidence is the hall's own site, or a ticket site for 金沢vanvan V4, whose site could not be opened. The backup table holds every row as it was, so a pair can be split again.
- [A hall with a second entry in the map catalog gets a third spelling] → A new Venue is created. The runbook's procedure merges it.
- [Two halls of one admin area have names that differ only in case, spacing or middle dots] → Production has no such pair today, and discovery already treats their Events as at one venue.

## Migration Plan

One data migration, applied to production when its pull request is merged. It takes its table locks all at once or not at all, for at most 10 seconds. Rollback: a further migration that restores the rows from `_correct_venue_places_backup`.

## Open Questions

None.
