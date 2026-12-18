## Context

See proposal.md, "Why". liverty-music/backend#1080 removed every case where a second implementation ran in the backend. The cases here have none there.

## Goals / Non-Goals

**Goals:** every scenario touched here is verified by a test that fails when the code a user reaches is broken; unused code is gone.

**Non-Goals:** the UNLISTED fan entry (liverty-music/specification#1147); a general gate against annotations on unused code.

## Decisions

### Where each scenario is verified

| Spec | Scenarios | What performs it | Test |
|---|---|---|---|
| entity/ticket | Issued ticket face; User corrects their details | fan tickets route (`tickets-route.ts`) | `test/routes/tickets-route.spec.ts` |
| entity/area | Japanese name present; No Japanese name | `localName` (organizer console) | `test/organizer/ui/venue-confirm.spec.ts` |
| entity/area | English viewer; Japan's zone | `shared/lib/zoned-time/zone-name.ts` | its unit test |
| entity/referral | Code from a link; Empty or too long; Other characters | the protovalidate rule on `ReferralCode` and `chk_orders_referral_code` | backend: validate the proto message; insert an Order |
| entity/referral | One code whatever the case in links | fan app (already annotated in frontend) | only the backend annotation is removed |
| entity/area | code, time zone, reference point and region rules | constraints of `areas` and `area_memberships` | backend rdb test against the migrated test database |
| entity/area | scenarios about particular Areas (`US-CA`, `US-TX`, `JP-40`) | the reference data | backend rdb test reading the seeded rows |

`Area.IsFirstLevel` stays: User and Venue rules call it.

### Two constraints for the region rules

- `areas`: `CHECK (kind <> 'region' OR (parent_code IS NULL AND replaced_by_code IS NULL))`.
- `area_memberships`: `CHECK (left(region_code, 2) = left(member_code, 2))`. `chk_areas_country` already makes the first two letters of a code its country, so no column or trigger is needed. Alternative: a composite foreign key through a new `country_code` column, rejected as more schema for the same rule.

The seed data satisfies both; adding a CHECK validates the existing rows, so a violation in prod would fail the migration instead of being kept.

### Removing the GeoLocation ranges from the attribute table

The ranges were stated only by the removed requirement and by this table. `Coordinates` accepts any value, and no database constraint limits an Area's reference point, so keeping them would state a rule nothing enforces.

### Preview and approval

- **Preview:** none. No behaviour a fan sees changes.
- **Approval before archive:** not needed. No UI change; the migration only adds constraints and rewrites no data.

### Frontend release

No frontend release is cut for this change (2026-12-17). frontend `main` carries the pre-releases v1.195.0 to v1.198.0, which wait for the owner's preview check, so a release now would ship them to production. liverty-music/frontend#1315 adds tests only, so production behaves the same without it; it ships with the next release the owner promotes. The push-path build of the merge commit (`51e8ceac`, "Deploy Frontend") succeeded. The close-out does not wait for that release.

### Backend findings

Implemented in liverty-music/backend#1081 (2026-12-17).

- "Country with one zone" has no database constraint: the reference data generator gives the zone. Its test reads `JP-13` and also checks that every non-region Area of a one-zone country has a zone.
- "Lower-level Area in a region" was already rejected by `fk_area_memberships_member`; only the other two region rules needed the new constraints. Each of the three rejection tests failed with its constraint dropped.
- `TicketFace` was used only by `Ticket.Face` and is removed with it. The story and usecase tests that read a face now assert the Ticket and User values directly.
- Released as backend v1.188.3 (2026-12-17). In prod `backend-migration` is Applied at `20261216230324`, every backend Deployment rolled out to v1.188.3, and the new pods logged no warning or error.

## Risks / Trade-offs

- [A frontend scenario loses coverage between the two merges] → the frontend tests merge first, then the backend removal.
- [Removing a spec leaves an empty spec directory at archive] → the archive task checks the three directories are gone.
