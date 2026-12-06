## REMOVED Requirements

### Requirement: Daily request limits on the map catalog

**Reason**: The per-day quota values are operating settings, and the stated values no longer match production.
**Migration**: The values live in cloud-provisioning's Pulumi program. The caller-visible failure of a refused place search is stated by `components/entity/venue/search-place` and `components/entity/venue/search-places`.

### Requirement: Monthly spend cap on generative AI

**Reason**: The cap amount is an operating setting, and the stated amount no longer matches production.
**Migration**: The owner sets the cap in Cloud Billing; cloud-provisioning's paid-API limits runbook says how. What a refused search returns is stated by `components/entity/ticket-sale/search-published-sales`; that a failed search stores nothing is already stated by the search operations and usecases.

### Requirement: Project spend alerts

**Reason**: Cost alerts to the owner are operations, not behavior of the product.
**Migration**: The budgets and their thresholds are declared in cloud-provisioning's Pulumi program.
