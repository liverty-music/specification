## Context

`cloud-provisioning/src/stripe/dynamic/` holds six dynamic providers that call Stripe's REST API. They back seven resources in the prod stack and one (the webhook endpoint) in the dev stack. The official provider `stripe/stripe` has a resource for each: `webhook_endpoint`, `payment_method_domain`, `payment_method_configuration`, `product`, `price`, `billing_portal_configuration`.

Read in the provider's source at v0.4.0 (2026-12-10), where it differs from our code:

| Case | Our dynamic provider | Official provider |
|---|---|---|
| Delete a Price | does nothing (the backend may still name it) | sets `active=false` |
| Delete the default payment method configuration | does nothing | sets `active=false` |
| Delete a Product or portal configuration | archives or deactivates | the same |
| Delete a payment method domain | disables it | does nothing |
| Create the payment method configuration | updates the account's default | creates a new, non-default one |
| Key changes between test and live | replaces the object | no rule for it |
| Webhook signing secret | captured at creation | the same (`secret`, only at creation) |

## Goals / Non-Goals

**Goals:** one maintained implementation of the Stripe resources; the same object ids; the same safety as today, which is that an apply never takes away an object the running backend uses, and that switching between test and live mode creates the objects in the new mode while a key rotated within one mode replaces nothing.

**Non-Goals:** the switch to live mode itself; the Dashboard-only settings (retries, recovery and receipt emails, language), for which the official provider has no resource either; managing any Stripe object we do not manage today.

## Decisions

### 1. Bridge the official provider

`pulumi package add terraform-provider stripe/stripe 0.4.0` generates `sdks/stripe/` and an entry in `Pulumi.yaml`, as for `PostHog/posthog`. The stack declares two provider instances, one with `stripeSecretKey` and one with `stripeWebhookAdminKey` for the endpoint, which keeps today's least-privilege split.

Alternative: keep the dynamic providers. Rejected: every new Stripe field or resource is code we write and test.

### 2. Every Stripe resource sets `retainOnDelete: true`

A replaced or removed object then stays at Stripe, in one rule instead of one per resource, which covers the two destructive differences in the table. A replaced Price, for example, stays on sale until the backend's setting names the new one. The webhook endpoint also keeps `protect: true`. The cost: an object that should go is removed by hand in the Dashboard.

### 3. A change of mode replaces through `replacementTrigger`

Each resource except the default payment method configuration sets `replacementTrigger` to the mode read from its key's prefix (`test` or `live`), so switching modes creates new objects and rotating a key does not. With decision 2 the old objects are left alone.

The default payment method configuration cannot be created, only adopted, so it must not have a `replacementTrigger`: a replacement made that way would create a new, non-default configuration. Instead it keeps `import` set to the stack config value `stripeDefaultPaymentMethodConfigurationId`. The engine imports only when that value differs from the id the state holds, and then replaces the old entry by importing (`isImport` and `NewImportReplacementStep` in [pulumi/pulumi `step_generator.go`](https://github.com/pulumi/pulumi/blob/master/pkg/resource/deploy/step_generator.go)). So the cutover changes the value to the live account's default configuration, and with decision 2 the sandbox one is left alone. Pulumi's SDK documentation says to remove `import` after importing; that advice protects against a later replacement of the same resource, which here only happens through a new import id.

### 4. Migrate in two applies, without state commands

1. **Prepare.** Add `retainOnDelete: true` to all seven dynamic resources, and set the webhook endpoint's `protect` to `false`, because `protect` would stop step 2 from dropping the old entry. The apply changes the state only.
2. **Switch.** Declare the new resources, importing the six existing objects by id, and remove the dynamic ones. Pulumi forgets the seven old entries without calling Stripe, creates a new webhook endpoint and writes its signing secret to Secret Manager.
3. **Retire the old endpoint** by hand in the Dashboard, once the backend has restarted with the new secret. Until the restart the old endpoint keeps delivering events the backend can verify, so none are lost.

Applying step 2 on a state where step 1 has not been applied would archive the Product and deactivate the portal configuration. So step 2 merges only after `pulumi stack export -s prod` shows `retainOnDelete` on all seven.

Afterwards a third PR removes the `import` options, except the payment method configuration's.

**The dev stack** has only the webhook endpoint, and a merge to `main` applies it without the owner. The same code takes it through the same two steps: its old entry is retained after step 1 and dropped in step 2, which creates a new endpoint in the dev sandbox. So step 2 also waits until dev's apply of step 1 has succeeded, and the old endpoint in the dev sandbox is deleted by hand with the prod one.

Alternatives: `pulumi state delete` by hand (seven owner commands, and an apply from `main` in between would recreate the objects); creating all objects anew (new ids to copy into the backend, and the existing test subscriptions stay on the old Prices).

### 5. Release and approval

- **Preview hostname:** not used. No `fan-web` or `fan-api` release.
- **Approval before archive:** needed, because it touches payments.

## Risks / Trade-offs

- [The provider is at 0.x] → Pin the version; Renovate proposes upgrades and the prod preview shows their effect.
- [An imported resource's declared inputs differ from the live object, so the import changes it] → The pull request's prod preview must show the six as imports with no property changes.
- [The bridged provider handles a mode change differently than expected] → Not testable without a live key. The cutover runbook already requires reading the preview before the apply; it lists what must appear.
- [Two webhook endpoints deliver until the old one is deleted, and the backend can verify only one of them: the new one fails before the restart (up to an hour), the old one after it] → Every event reaches the backend through one of the two. Delete the old endpoint right after the restart. The "Stripe Webhook Failures" alert may fire once.
- [The restricted webhook key lacks a permission the official provider needs at creation] → The apply fails and the old endpoint keeps working; widen the key in the Dashboard.

## Migration Plan

Decision 4. Rollback before step 2 is a revert. After step 2, reverting would create the objects anew, so fix forward.
