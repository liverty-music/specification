## 1. cloud-provisioning: prepare the state for the swap

- [x] 1.1 Add `retainOnDelete: true` to all seven dynamic Stripe resources, and set the webhook endpoint's `protect` to `false` with a comment that the next PR replaces it; merge and verify the PR's prod preview changes no Stripe object
- [x] 1.2 Owner: run the prod `pulumi up` from the Pulumi Cloud console
- [x] 1.3 Verify read-only that `pulumi stack export -s prod` shows `retainOnDelete` on all seven and `protect` off on the endpoint, and that `pulumi stack export -s dev` shows the same on dev's endpoint (dev applies on merge)

## 2. cloud-provisioning: switch to the official provider

- [x] 2.1 `pulumi package add terraform-provider stripe/stripe 0.4.0`; commit `sdks/stripe/` and the `Pulumi.yaml` entry
- [x] 2.2 Write tests first, with Pulumi mocks, that fail on today's code: every Stripe resource sets `retainOnDelete`, the webhook endpoint is `protect: true`, `replacementTrigger` follows the key's mode (`test`, `live`, unchanged by a rotation), and the default payment method configuration has no `replacementTrigger` and imports the id from the stack config
- [x] 2.3 Declare the seven resources with the official provider (design.md decisions 1 to 3), with `import` for the six existing objects (ids read from `pulumi stack export -s prod`) and `stripeDefaultPaymentMethodConfigurationId` in `Pulumi.prod.yaml`; keep the stack output names the ConfigMap ids come from
- [x] 2.4 Delete `src/stripe/dynamic/` and its tests
- [x] 2.5 Rewrite `docs/runbooks/stripe-livemode-cutover.md` steps 3 to 6 and "Going back" for the new resources: the config value of the live default payment method configuration, unprotecting the endpoint, what the preview must show, deleting the sandbox webhook endpoint in the Dashboard; update `docs/runbooks/stripe-follow-plans.md` "What this program manages" and "Changing a price"
- [ ] 2.6 Verify in the PR's prod preview: six imports with no property change, one new webhook endpoint, the seven old entries deleted with their objects retained, and a new version of the signing secret; in the dev preview, one new endpoint and the old entry deleted with its object retained; then merge and verify that dev's apply succeeded
- [ ] 2.7 Owner: run the prod `pulumi up` from the Pulumi Cloud console

## 3. cloud-provisioning: check and clean up

- [ ] 3.1 Right after the backend Pods restart with the new signing secret, owner: delete the old webhook endpoint in the prod sandbox's Dashboard and in the dev sandbox's (in each, the one whose id the stack no longer holds)
- [ ] 3.2 Verify read-only: the backend Pods run with the new signing secret, `pulumi preview -s prod` shows no Stripe change, and the stack outputs hold the same Price and portal configuration ids as the ConfigMap
- [ ] 3.3 Owner: in the fan app, change the plan once with a test card; verify in the logs that the webhook delivery returned 2xx
- [ ] 3.4 Remove the `import` options of the five resources that no longer need them (the payment method configuration keeps its own) and verify the prod preview shows no change
