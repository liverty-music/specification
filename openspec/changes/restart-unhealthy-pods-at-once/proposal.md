## Why

An API server that hangs in production is restarted up to 190 seconds after Kubernetes has decided to restart it, and a web server up to 120 seconds after. The cause is the `preStop` sleep (120 and 90 seconds). It exists so that a healthy Pod can finish its requests during a release, but Kubernetes also runs it before it restarts a container whose liveness or startup probe failed. On 2026-12-03 the admin console API waited exactly those 120 seconds (design.md, "What was checked"). Most of these servers run as a single Pod, so the wait is added to the outage.

The change `align-load-balancer-time-limits` fixed this for the two sign-in servers only and left the others as a follow-up. This is that follow-up.

## What Changes

- An unhealthy server is stopped within 15 seconds and started again. This holds for the four API servers, the identity service, the series image process, the four web servers, both preview lanes and the two sign-in servers.
- The sign-in servers move from 30 seconds to the same limit. A measurement for this plan showed that their present setting takes 32 seconds, which is more than the 30 their spec allows.
- A release still lets every server finish its requests: the `preStop` sleep and the grace period of the Pod stay as they are.
- A test finds a server with a `preStop` sleep that lacks the setting, also one that is added later.

No screen and no fan action changes, so no analytics event is needed.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `components/infrastructure/backend/process/health-probes`: a backend process that fails its health check is stopped within 15 seconds.
- `components/infrastructure/fan/web/global/page-delivery`: the same for the web servers of the four apps.
- `components/infrastructure/fan/web/global/hosted-login`: the limit for the sign-in servers goes from 30 to 15 seconds.

## Impact

- **cloud-provisioning**: the liveness and startup probes of 14 Deployments, and `scripts/__tests__/load-balancer-time-limits.test.ts`. **The merge reaches production at once through ArgoCD and replaces the Pods of all 14 Deployments one time**, by a rolling update.
- **specification**: the specs above.
- **backend, frontend**: no change and no release.
- No change in progress edits the same specs or manifests (checked on 2026-12-28 in every open worktree).
