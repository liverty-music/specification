## Context

Production has these limits on paid external services (read 2026-12-05):

| Limit | Where it is set today |
| --- | --- |
| Places API (New) per-day request quotas | cloud-provisioning `src/gcp/index.ts` |
| Project monthly budget, alert only | cloud-provisioning `src/gcp/index.ts`, amount in ESC |
| Gemini API monthly spend cap, ¥5,500 gross, thresholds 50/80/100% | only in Cloud Billing, created by a direct Budget API call (archived `cap-paid-api-spend`) |

`@pulumi/gcp` 10.6.0, the latest release, has no spend cap field on `gcp.billing.Budget`. The Cloud Billing Budget API v1 does (`spendCap.inputState`, discovery document read 2026-12-05).

A refused call reaches the backend in one of two ways: a spent rate or spending limit as HTTP 429, and the Cloud Billing cap as HTTP 403 `PERMISSION_DENIED` (observed 2026-11-30). The backend already maps them to ResourceExhausted and PermissionDenied.

## Goals / Non-Goals

**Goals:**

- Specs state only what a caller of an operation observes when a paid service refuses it.
- Every paid-API limit that has an API is declared in the Pulumi program.

**Non-Goals:**

- Changing any amount, quota or threshold in production.
- Changing how the backend maps or retries a refusal.
- Managing the AI Studio spend cap, which this change only names in the runbook.

## Decisions

### D1. Retire the `paid-api-spend-cap` spec

All three requirements are removed. The caller-visible parts move to the operations that call the paid service; amounts, quotas, thresholds and alert recipients live only in cloud-provisioning.

**Rejected:** keeping the requirements without numbers. "Spending is capped" with no value cannot be verified and names no behavior of an operation.

### D2. Declare the spend cap budget with a Pulumi dynamic resource

`src/gcp/dynamic/spend-cap-budget.ts` calls the Budget API, as cloud-provisioning's rules require when no provider covers a persistent setting. It is declared for prod only.

- **Inputs:** billing account, project number, service id, display name, amount in JPY, threshold ratios, and an access token taken from the GCP provider's own credentials (`gcp.organizations.getClientConfig`), kept as a secret.
- **Create adopts.** Dynamic resources cannot be imported, so create first looks for a budget with the display name on the billing account. One match with a spend cap is adopted, and only fields that differ are patched; a budget with the declared values is not written at all. No match creates the budget with `spendCap.inputState: CONFIGURED`. Several matches, or a match without a spend cap, fail.
- **Update** patches the amount and thresholds. Cloud Billing refuses edits to an enforced cap; the error fails the apply, and the runbook says how to lift the cap first.
- **Delete does nothing.** Dropping the resource from the program must not silently remove a limit on a paid service.
- **Diff ignores the access token**, which changes on every run. A change of billing account, project, service or display name replaces the resource; the old budget stays, by the delete rule.

The declared amount is ¥5,500, the live value. It is a constant in the program so that a change to it is reviewed as a diff.

**Rejected:** a runbook only (the API exists and the setting persists); waiting for the provider (the cap has been outside the program since October, and the spec drifted from it meanwhile).

### D3. One runbook for paid-API limits

`docs/runbooks/paid-api-limits.md` lists each limit, where it is set, what a refusal looks like to the backend, and how to lift an enforced Gemini cap.

## Risks / Trade-offs

- [The dynamic resource has no drift detection] → `pulumi refresh` cannot read it with a stored short-lived token. A change made in the console is overwritten only when the declared values change. Accepted for one rarely edited budget; replace it with `gcp.billing.Budget` once the provider supports spend caps.
- [The deployment's identity may lack permission to read or patch budgets] → It already manages the project budget on the same billing account; a refusal fails the apply loudly and changes nothing.

## Migration Plan

1. Plan PR (this change).
2. backend: tests and comments; no release needed for them.
3. cloud-provisioning: merge, then the owner runs the prod `pulumi up`. With live values equal to the declared ones, it adopts the budget without writing it.
4. Read the budget back, then archive.
