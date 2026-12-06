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
- Every paid-API limit is written down in one runbook that says where it is set.

**Non-Goals:**

- Changing any amount, quota or threshold in production.
- Changing how the backend maps or retries a refusal.
- Managing the AI Studio spend cap, which this change only names in the runbook.

## Decisions

### D1. Retire the `paid-api-spend-cap` spec

All three requirements are removed. The caller-visible parts move to the operations that call the paid service; amounts, quotas, thresholds and alert recipients live only in cloud-provisioning.

**Rejected:** keeping the requirements without numbers. "Spending is capped" with no value cannot be verified and names no behavior of an operation.

### D2. The owner sets the Gemini spend cap by hand

Decided by the owner on 2026-12-06: the cap is changed often and managing it in code adds too little value. cloud-provisioning's rule on persistent settings gets a case for a setting the owner decides to tune by hand.

**What was tried first.** This change declared the budget with a Pulumi dynamic resource, which was not asked for (cloud-provisioning#878, #879). Its first apply failed with 403: `pulumi-cloud` has no role on the billing account, and the budget list was not scoped to the project. Scoped, the second apply adopted the budget without writing it (deployment 746, `etag` 1796112033203791 unchanged). The resource was then removed; its delete does nothing, so the budget stays.

### D3. One runbook for paid-API limits

`docs/runbooks/paid-api-limits.md` lists each limit, where it is set, what a refusal looks like to the backend, and how to lift an enforced Gemini cap.

## Risks / Trade-offs

- [A hand-set cap has no review and no history in git] → Accepted by the owner. Cloud Billing is the only record of its value; the runbook reads it.

## Migration Plan

1. Plan PR (this change).
2. backend: tests and comments; no release needed for them.
3. cloud-provisioning: the runbook, then the removal of the resource; the owner runs the prod `pulumi up`, which drops it from state.
4. Read the budget back, then archive.
