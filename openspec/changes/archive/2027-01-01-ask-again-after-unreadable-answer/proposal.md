## Why

A concert search asks Gemini for its result as JSON. Twice since 2026-11-28, out of 732 answers, the text that came back was not valid JSON (Creepy Nuts on 2026-12-06, Mary J. Blige on 2026-12-30). Such a search fails at once, an admin is alerted, and the artist's new concerts wait at least until the next daily run. The code gives the reason "the same prompt is unlikely to fix it", but that is wrong: on 2026-12-31 the same search was run again by hand and returned 5 events.

## What Changes

- When an answer cannot be read, because it has no text or its text is not the JSON that was asked for, the search sends the same request once more, at once.
- When the second answer cannot be read either, the search fails as it does today, and an admin is alerted.
- The search for ticket sales gets the same rule. It asks the same model in the same way and fails for the same reason.
- An answer that cannot be read is logged with the text around the place where it breaks. Today only its first 1,000 characters are logged, which did not show the break in either case, so the cause is still unknown.

No screen and no fan action changes, so no analytics event is needed. Every request, the repeated one included, is already reported as an LLM generation.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `components/entity/concert/search`: a response that cannot be read is asked for once more, and is logged with the place where it breaks.
- `components/entity/ticket-sale/search-published-sales`: the same two rules.

`components/usecase/concert/search-new-concerts` and `components/usecase/ticket-sale/discover-for-artist` stay as they are: they still see one search that succeeds or fails.

## Impact

- backend: `ConcertSearcher` and `TicketSaleSearcher` in `internal/infrastructure/gcp/gemini`, and their tests. It reaches production with a backend release.
- No change in frontend, cloud-provisioning, proto or the database.
