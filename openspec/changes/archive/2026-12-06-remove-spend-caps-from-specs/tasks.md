## 1. backend: scenario tests (components/entity/venue/search-place, search-places, components/entity/ticket-sale/search-published-sales)

- [x] 1.1 In `internal/infrastructure/maps/google`, add cases where the catalog answers 429 to the text search and to the autocomplete request and assert ResourceExhausted, annotated with the "Request limit spent" scenarios of `search-place` and `search-places`
- [x] 1.2 In `ticket_sale_searcher_test.go`, change the "Spend cap reached" case to the observed 2026-11-30 answer (403, PermissionDenied) and add "Refused for a limit" (429, ResourceExhausted); correct the comments in `ticket_sale_searcher.go` and `internal/entity/ticket_sale_discovery.go` that say a spend cap is a 429; make the `discover-for-artist` "Search fails with a spend cap" tests fail the search with PermissionDenied; merge the PR

## 2. cloud-provisioning: spend cap budget in Pulumi (design D2, D3)

- [x] 2.1 Add the dynamic resource `src/gcp/dynamic/spend-cap-budget.ts` with unit tests covering adopt without a write, adopt with a patch, create, ambiguous or capless match failing, update, delete doing nothing, and diff ignoring the access token
- [x] 2.2 Declare the Gemini spend cap with it for prod in `src/gcp/index.ts` at the live values, replace the comment that says it lives outside IaC, and verify a read-only prod `pulumi preview` shows this one create and no other change beyond the baseline of `main`; read the live budget from the Budget API and record its etag, amount, thresholds and `spendCap.outputState` in the PR
- [x] 2.3 Write `docs/runbooks/paid-api-limits.md` and correct the "GCP cost guardrails" row of `docs/DEV_VS_PROD_DIFFERENCES.md`; merge the PR
- [x] 2.5 After the first prod apply failed with 403 on the budget list, scope the list to the project and merge (cloud-provisioning#879)
- [x] 2.4 After the owner runs the prod `pulumi up`, read the budget back from the Budget API and verify its etag, amount, thresholds and `spendCap.outputState` are those read before the apply

## 3. cloud-provisioning: leave the cap to the owner (design D2)

- [x] 3.1 Remove the dynamic resource, say in the runbook how to read, change and lift the cap, add the owner's case to AGENTS.md "Changing Pulumi code", and merge the PR
- [x] 3.2 Allow the same case in the `tasks` rule of `openspec/config.yaml`, and merge the PR
- [x] 3.3 After the owner runs the prod `pulumi up`, verify the resource is gone from the stack and the budget's etag, amount and `spendCap.outputState` are unchanged

Evidence (2026-12-06, read-only from prod): prod `pulumi up` stack version 319 succeeded (1 delete); `gemini-spend-cap` is no longer in the stack; the budget reads ¥5,500, `etag` 1796112033203791, thresholds 0.5/0.8/1, `spendCap.outputState` CONFIGURED, all as before the first apply.

Shipped in specification#1557 and #1561, backend#1020 (released in v1.177.2, rolled out to every prod backend workload on 2026-12-06), and cloud-provisioning#878, #879 and #880 (applied to prod by the owner: stack versions 318 and 319).
