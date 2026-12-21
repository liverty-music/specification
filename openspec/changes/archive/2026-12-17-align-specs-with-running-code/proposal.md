## Why

Some scenarios of the living specs are verified by tests of code that nothing runs, so breaking the behaviour a user gets leaves them green. liverty-music/backend#1080 moved the scenarios that had running code; what is left has no running code in the backend because it is done elsewhere (a database constraint, the schema, the frontend), because no usecase calls it any more, or because nothing enforces it.

## What Changes

- **Remove three entity behaviors no usecase calls:** Order.GetByCheckoutID, Order.ListByUser and Checkout.GetByCardAuthorizationID. Their callers (order issuance from a checkout, user deletion, payment fulfilment) were rebuilt without them.
- **Remove the GeoLocation validation requirement.** A GeoLocation is built only from an Area (ConcertUseCase.ListByLocation resolves the area code first), so no input can be rejected.
- **State and enforce two region rules.** A region groups only first-level Areas of its own country, and has no parent and no replacement. The database enforces both.
- **Verify the remaining scenarios where the behaviour runs** (no spec change): Ticket face and Area display names in the frontend, ReferralCode format against the schema rule and the database constraint, Area code, time zone and reference point rules against the database. The unused backend functions are removed.

No user-visible behaviour changes. Out of scope: the fan entry for UNLISTED share links (liverty-music/specification#1147), which keeps SeriesRepository.GetByUnlistedToken.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `components/entity/order/get-by-checkout-id`: removed.
- `components/entity/order/list-by-user`: removed.
- `components/entity/checkout/get-by-card-authorization-id`: removed.
- `components/entity/geo-location`: the validation requirement is removed. (Purpose) the attribute table drops the coordinate ranges, which only that requirement stated; Coordinates accepts any value.
- `components/entity/area`: the region requirement gains the country, parent and replacement rules.

## Impact

- **backend:** the three repository methods and their queries and mocks; `GeoLocation.Validate`, `ReferralCode.Validate`, `Ticket.Face`, `Area.Validate`, `ValidateTimeZone`, `Group`, `Name` and `AreaTimeZone.DisplayName`; one migration adding two CHECK constraints.
- **frontend:** tests only.
- No proto change, no release of the schema, no analytics event (no screen or fan action changes).
