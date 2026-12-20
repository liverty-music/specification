# Tasks

## 1. frontend

- [x] 1.1 Annotate and cover entity/ticket "Issued ticket face" and "User corrects their details" in `test/routes/tickets-route.spec.ts`; verify each test fails when the face's name or phone number is dropped
- [x] 1.2 Cover entity/area "Japanese name present" and "No Japanese name" on `localName` in `test/organizer/ui/venue-confirm.spec.ts`, and "English viewer" and "Japan's zone" on `zone-name.ts`; verify each fails when the language choice is inverted
- [x] 1.3 Merge and release; verify the production build of the release succeeded (merged, no release cut; see design.md "Frontend release")

## 2. backend

- [x] 2.1 Add the two CHECK constraints (`schema.sql` and a migration, `db-migration-workflow` skill) with tests for entity/area "Area of another country in a region", "Region with a parent", "Prefecture in its region" and "Lower-level Area in a region"; verify each rejection test fails without the constraint
- [x] 2.2 Move the other entity/area code, time zone and reference point scenarios to rdb tests against the constraints and reference data, then remove `Area.Validate`, `ValidateTimeZone`, `Group`, `Name` and `AreaTimeZone.DisplayName` with their tests; verify no scenario annotation is lost except those in frontend
- [x] 2.3 Verify entity/referral "Code from a link", "Empty or too long" and "Other characters" on the `ReferralCode` proto rule and `chk_orders_referral_code`; remove `ReferralCode.Validate`, `Ticket.Face` and their tests and annotations
- [x] 2.4 Remove `GeoLocation.Validate` with its tests; verify the build
- [x] 2.5 Remove Order.GetByCheckoutID, Order.ListByUser and Checkout.GetByCardAuthorizationID (interfaces, queries, mocks, contract tests); tests that read through them read the same rows another way; verify `git grep` finds none of the three
- [x] 2.6 Merge and release; verify the AtlasMigration status is healthy in prod and the rollout finished

## 3. specification

- [x] 3.1 Verify the change and archive it; verify the three removed spec directories are gone from `openspec/specs`
