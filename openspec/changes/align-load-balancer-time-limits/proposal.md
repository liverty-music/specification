## Why

Every request to Liverty Music passes the Google Cloud load balancer, which has its own time limits. Where a server behind it has a shorter limit, the server closes a connection the load balancer is about to use, or the load balancer gives up before the server answers, and the caller gets a bare 502 or 504.

[backend#1159](https://github.com/liverty-music/backend/pull/1159) fixed this for the backend's own servers after two calls from a phone on a slow network failed on 2026-12-27. No spec holds that behaviour, so a refactor could remove it, and the other servers behind the load balancer still have the mismatch. The production log shows no failure they caused in the last 30 days (design.md, "What production shows"): for them this change prevents a failure, it does not repair one that was seen.

## What Changes

- **Specs**: one capability states the time limits of every server the backend runs behind the load balancer. It takes over the 30-second limit that today is written for the fan API only, and adds: a body that arrives slowly is waited for, one that never finishes is cut off, the server gives up before the load balancer does, an idle connection is kept longer than the load balancer keeps it, a stopping server finishes its calls, and the load balancer logs every request.
- **backend**: no change of behaviour. The tests of backend#1159 get their `@spec` marks, and the webhook server gets a test that a body that never finishes is cut off.
- **frontend**: the four web servers (fan, admin, organizer, reception) keep an idle connection for 620 seconds instead of 5 minutes.
- **cloud-provisioning**:
  - The load balancer waits 60 seconds instead of 30 for the admin, organizer and reception APIs, as it already does for the fan API, and logs their requests. Their access log is off today.
  - The hosted login's web server keeps an idle connection for 620 seconds instead of 5. This is the largest gap found, and it was not in the report that started this change.
  - The webhook server and both sign-in servers (Zitadel's API and hosted login) get connection draining. They are the only servers behind the load balancer without it.
  - A test checks every server behind the load balancer against these rules, so that a server added later cannot miss them.

No screen and no fan action changes, so no analytics event is needed.

## Capabilities

### New Capabilities

- `components/infrastructure/backend/process/request-time-limits`: how long the API servers and the webhook server wait for a request, work on it and keep a connection, in relation to the load balancer in front of them.

### Modified Capabilities

- `components/infrastructure/fan/api/server/request-timeout`: removed. Its one requirement moves to the new capability, where it holds for the admin, organizer and reception APIs too.
- `components/infrastructure/fan/web/global/page-delivery`: the web servers of the four apps keep idle connections longer than the load balancer does, and finish their requests before they stop. The second is in place since November but was never written down.
- `components/infrastructure/fan/web/global/hosted-login`: the sign-in servers do both, and the load balancer logs their requests.

## Impact

- **backend**: `internal/infrastructure/server` tests and comments. No release.
- **frontend**: `Caddyfile`, `Caddyfile.admin`, `Caddyfile.organizer`, `Caddyfile.reception` and a test. One release.
- **cloud-provisioning**: `GCPBackendPolicy` manifests of the backend and zitadel namespaces, Zitadel Helm values and overlays, one test. A merge reaches production at once and restarts the sign-in servers one time.
- The running change `replace-places-google-no-longer-knows` touches none of these files. `prepare-production-for-public-launch` assumes that every Service already has a policy for timeouts, draining and access logs; this change makes that true for timeouts and draining.
