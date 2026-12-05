## Why

The spec `components/infrastructure/backend/process/paid-api-spend-cap` states budget amounts, alert thresholds and per-day quotas of paid external services. These are operating settings, not behavior of the product, and the copy has already drifted from production: the spec says the generative AI cap is ¥4,000 and place detail reads are limited to 100 a day, while production runs ¥5,500 and 1,200. The one behavior an operation owes its caller, which error a refused call returns, is partly wrong too: the cap in force refuses with a permission denial (observed 2026-11-30), but the ticket-sale search spec expects every spend cap to arrive as a spent limit.

The generative AI cap is also the only cost guardrail that exists in no repository: it was created by a direct API call.

## What Changes

- Remove the whole `paid-api-spend-cap` spec: amounts, quotas, thresholds and alert emails are no longer specified.
- State the caller-visible behavior on the operations themselves: a place search the map catalog refuses for a spent request limit fails with ResourceExhausted.
- Correct the ticket-sale search: a refusal for a rate or spending limit fails with ResourceExhausted, and a denial of access (how the cap in force refuses) fails with PermissionDenied.
- Manage the generative AI spend cap budget in cloud-provisioning's Pulumi program, adopting the live budget at its current amount, and document every paid-API limit in a runbook there.

No runtime behavior of the product changes, and no limit or amount in production changes.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `components/infrastructure/backend/process/paid-api-spend-cap`: every requirement is removed, which retires the spec.
- `components/entity/venue/search-place`: adds the failure for a spent request limit.
- `components/entity/venue/search-places`: adds the failure for a spent request limit.
- `components/entity/ticket-sale/search-published-sales`: the failure requirement distinguishes a limit refusal from a denial of access.
- `components/usecase/ticket-sale/discover-for-artist`: the scenario of the outcome signal says that the refusal reported as permission denied is a denial of access, so it does not contradict a limit refusal.

Its scenario "Search fails with a spend cap" is unchanged: nothing is recorded after any failed search.

## Impact

- **specification**: the spec edits above.
- **backend**: tests for the new and renamed scenarios, and comments that call a spend cap a 429. No code behavior changes.
- **cloud-provisioning**: a dynamic resource for the spend cap budget, a runbook, and the stale cost-guardrail comment and document row. The prod `pulumi up` is the owner's step.
