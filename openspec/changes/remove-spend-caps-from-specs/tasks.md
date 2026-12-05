## 1. backend: scenario tests (components/entity/venue/search-place, search-places, components/entity/ticket-sale/search-published-sales)

- [ ] 1.1 In `internal/infrastructure/maps/google`, add cases where the catalog answers 429 to the text search and to the autocomplete request and assert ResourceExhausted, annotated with the "Request limit spent" scenarios of `search-place` and `search-places`
- [ ] 1.2 In `ticket_sale_searcher_test.go`, change the "Spend cap reached" case to the observed 2026-11-30 answer (403, PermissionDenied) and add "Refused for a limit" (429, ResourceExhausted); correct the comments in `ticket_sale_searcher.go` and `internal/entity/ticket_sale_discovery.go` that say a spend cap is a 429; make the `discover-for-artist` "Search fails with a spend cap" tests fail the search with PermissionDenied; merge the PR

## 2. cloud-provisioning: spend cap budget in Pulumi (design D2, D3)

- [ ] 2.1 Add the dynamic resource `src/gcp/dynamic/spend-cap-budget.ts` with unit tests covering adopt without a write, adopt with a patch, create, ambiguous or capless match failing, update, delete doing nothing, and diff ignoring the access token
- [ ] 2.2 Declare the Gemini spend cap with it for prod in `src/gcp/index.ts` at the live values, replace the comment that says it lives outside IaC, and verify a read-only prod `pulumi preview` shows this one create and no other change beyond the baseline of `main`; read the live budget from the Budget API and record its etag, amount, thresholds and `spendCap.outputState` in the PR
- [ ] 2.3 Write `docs/runbooks/paid-api-limits.md` and correct the "GCP cost guardrails" row of `docs/DEV_VS_PROD_DIFFERENCES.md`; merge the PR
- [ ] 2.4 After the owner runs the prod `pulumi up`, read the budget back from the Budget API and verify its etag, amount, thresholds and `spendCap.outputState` are those read before the apply
