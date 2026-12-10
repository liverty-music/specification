## Why

cloud-provisioning manages its seven Stripe resources with about 1,200 lines of hand-written Pulumi dynamic providers and their tests. Stripe now publishes an official Terraform provider (`stripe/stripe` 0.4.0, 2026-12-07) that covers every one of them, so we can stop maintaining our own client. Doing it before the switch to live mode means the live objects are created by the official provider from the start.

## What Changes

- cloud-provisioning declares the webhook endpoint, payment method domain, default payment method configuration, follow plan Product, both Prices and the Billing Portal configuration with the official provider, bridged into Pulumi the way the PostHog provider already is.
- The existing sandbox objects are imported, so their ids stay and no backend or frontend setting changes. The webhook endpoint is the exception: Stripe returns its signing secret only at creation, so a new endpoint replaces the old one.
- `src/stripe/dynamic/` is deleted.
- The live-mode cutover runbook is rewritten for the new resources.
- Nothing a fan sees changes.

## Capabilities

### New Capabilities

- `components/infrastructure/backend/process/payment-provisioning`: what provisioning must never do to the payment provider's objects the running backend uses. The behaviour exists today inside the dynamic providers' code and comments only; the official provider does not have it by default, so it is written down before the code that kept it is removed.

### Modified Capabilities

None. No analytics event: no screen or fan action changes.

## Impact

- cloud-provisioning: `src/index.ts`, `src/stripe/`, new `sdks/stripe/`, `Pulumi.yaml`, `Pulumi.prod.yaml`, `docs/runbooks/stripe-livemode-cutover.md`, `docs/runbooks/stripe-follow-plans.md`.
- The owner applies prod twice.
- The owner deletes the old webhook endpoint in the Stripe Dashboard once the backend uses the new one. Until then the "Stripe Webhook Failures" alert may fire. No event is lost, and prod runs on a sandbox with no fans.
