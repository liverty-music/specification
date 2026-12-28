## Context

Why the change is needed is in proposal.md. This document says how Kubernetes stops a container, what was checked, and then what was decided.

### Two reasons to stop a container, one sleep

The kubelet, the part of Kubernetes that runs on each node, stops a container in two situations. In both it first runs the `preStop` hook, then sends SIGTERM, and kills the process when the grace period is over. The grace period starts with the hook, not after it.

| Situation | What the `preStop` sleep is good for | Grace period used |
|---|---|---|
| A release or a node drain replaces a healthy Pod | The Pod goes on answering while the load balancer stops sending to it | `terminationGracePeriodSeconds` of the Pod |
| The liveness or startup probe failed, so the container is restarted | Nothing: the process has not answered its probe for about 40 seconds or longer | `terminationGracePeriodSeconds` of the probe; without it, the Pod's |

Setting the probe's own value therefore shortens only the second situation.

### What was checked

**Documentation**, read on 2026-12-28:

- [Container lifecycle hooks](https://kubernetes.io/docs/concepts/containers/container-lifecycle-hooks/): `PreStop` "is called immediately before a container is terminated due to an API request or management event such as a liveness/startup probe failure".
- [Probes](https://kubernetes.io/docs/concepts/workloads/pods/probes/), probe-level `terminationGracePeriodSeconds`: "When both a pod- and probe-level `terminationGracePeriodSeconds` are set, the kubelet will use the probe-level value." It "**cannot** be set for readiness probes. It will be rejected by the API server."

**Production log**, 2026-12-03, `admin-console-api`: the startup probe failed for the last time at 15:53:01 ("Container server failed startup probe, will be restarted"), and the restart began at 15:55:01, after exactly the 120 seconds of the sleep. In the 30 days before 2026-12-28, probes restarted containers of the backend and zitadel namespaces six times.

**Measurement** on 2026-12-28 with a local Kubernetes 1.36.6, the version production runs. Each Pod failed its probe on purpose; the time is from the `Killing` event to the end of the process, which Kubernetes records in whole seconds.

| `preStop` sleep | Grace period of the Pod | Grace period of the probe | Process on SIGTERM | Stopped after |
|---|---|---|---|---|
| 40 s | 60 s | not set | ignores it | 60 s |
| 40 s | 60 s | 30 s | ignores it | 32 s |
| 40 s | 60 s | 10 s | ignores it | 12 s |
| 40 s | 60 s | 10 s | exits | 11 s |
| 40 s | 60 s | 10 s (startup probe) | ignores it | 13 s |
| 5 s | 45 s | 10 s | ignores it | 10 s |

Two more results: a healthy Pod with the probe's value set to 10 took 42 seconds to delete, so it kept its whole 40-second sleep; and the API server rejected the value on a readiness probe ("must not be set for readinessProbes").

The 2 seconds above the set value come from the kubelet: when the sleep has used up the grace period, it still gives the process 2 seconds after SIGTERM (`minimumGracePeriodInSeconds` in [`kuberuntime_manager.go`, release 1.36](https://github.com/kubernetes/kubernetes/blob/release-1.36/pkg/kubelet/kuberuntime/kuberuntime_manager.go)). So the sign-in servers, set to 30 in cloud-provisioning#976, can take 32 seconds, although their spec says "within 30 seconds".

### The Deployments concerned

These are all Deployments, StatefulSets and DaemonSets with a `preStop` in the production cluster, read on 2026-12-28.

| Deployments | `preStop` sleep | Probes | Grace period of the probe today |
|---|---|---|---|
| `fan-api`, `fan-api-candidate`, `admin-console-api`, `organizer-console-api`, `reception-api` | 120 s | liveness, startup | not set |
| `identity`, `series-image-processor` | 5 s | liveness | not set |
| `fan-web-app`, `fan-web-candidate`, `admin-console-web-app`, `organizer-console-web-app`, `reception-web-app` | 90 s | liveness | not set |
| `zitadel-api` | 90 s | liveness, startup | 30 s |
| `zitadel-api-login` | 90 s | liveness | 30 s |

## Goals / Non-Goals

**Goals:**

- Every server with a `preStop` sleep is stopped within 15 seconds once Kubernetes has decided that it is unhealthy.
- A server added later cannot miss the setting unnoticed.

**Non-Goals:**

- Detecting an unhealthy server sooner. The probe intervals stay: three failures in a row, 20 or 30 seconds apart.
- The workflow worker. It has no `preStop`: it receives SIGTERM at once.

## Decisions

### 1. One value for all 14 Deployments: 10 seconds

Every liveness and startup probe of a container with a `preStop` sleep gets `terminationGracePeriodSeconds: 10`. With the 2 seconds of the kubelet, such a container is stopped after about 12. The specs say 15 seconds, which leaves room for the kubelet's own delay.

- *30 seconds, the present value of the sign-in servers:* rejected. For the servers with a long sleep, the time is spent in the sleep and not in shutting down; the process has the same 2 seconds after SIGTERM either way. The value would only make the outage 20 seconds longer, and it does not keep the 30 seconds of the spec.
- *1 second, the smallest value allowed:* rejected. `identity` and `series-image-processor` sleep for only 5 seconds, so with 10 they still have 5 seconds to shut down; with 1 they would have 2.

### 2. The rule is tested for every server with a `preStop`, not only those behind a route

The test of cloud-provisioning#976 renders the production overlays and follows every `HTTPRoute` to its Services, but it checks this rule for the zitadel namespace only. It now checks each container with a `preStop` in every Deployment, StatefulSet and DaemonSet of the rendered overlays (backend, frontend, zitadel; liverty-music/cloud-provisioning#980 added the last two kinds, which hold no `preStop` today): the grace period of its liveness and startup probe plus 2 seconds is at most 15 seconds.

This includes every Service behind a route, because the same test already demands a `preStop` sleep from those. It also includes `identity` and `series-image-processor`, which no route reaches. A manifest with a `preStop` in another namespace fails the test, so that the rule cannot be bypassed by a new namespace.

That a release keeps the whole sleep is already tested in the same file ("a stopping server finishes the requests it was sent": the Pod's grace period is longer than the sleep) and required by the specs `request-time-limits`, `page-delivery` and `hosted-login`.

### 3. The backend's requirement goes to `health-probes`

That spec already states when the platform should restart a backend process, and it covers the identity service. `request-time-limits` covers only the servers behind the load balancer. The web servers and the sign-in servers have their rule beside their draining rule, in `page-delivery` and `hosted-login`.

### 4. Preview: no

No screen changes, and a restart cannot be judged by looking at the preview hostname. The two preview lanes get the setting in the same merge.

### 5. Approval before archive: not needed

The change touches no screen, stored data, payment or sign-in rule, and reverting one pull request undoes it.

## Risks / Trade-offs

- [The merge replaces the Pods of 14 Deployments at the same time, the sign-in servers included] → Each new Pod is ready before the old one stops. The database budget in `src/gcp/components/postgres.ts` counts every pool twice for a release. The sign-in check that runs in production and the load balancer log are read after the merge.
- [The merge also restarts the preview lanes, while the owner may be looking at a held release] → Before the merge, check that no preview is held: the candidate and the stable image tags are equal for `fan-api` and `fan-web`. If they differ, wait for the owner's decision on that preview.
- [A server that is slow but still working loses the calls it has not finished after about 12 seconds] → By then it has missed three liveness checks in a row. Its readiness check, which runs twice as often, normally fails first and takes it out of the load balancer.
- [An unhealthy API server has 2 seconds instead of up to 60 to shut down in order] → A process that does not answer its probe seldom completes an orderly shutdown, and the database closes the connections of a process that is gone.

## Migration Plan

One pull request in cloud-provisioning, live on merge. To roll back, revert it, which replaces the Pods once more.

## Production check

Made on 2026-12-28 after liverty-music/cloud-provisioning#979 was merged at 08:56:22 UTC. All times are UTC. Everything was read-only.

**Rollout.** ArgoCD created the new Pods of the backend and zitadel namespaces at 08:59 and those of the frontend namespace at 09:02 to 09:03. At 09:07:57 no old Pod was left, every container was ready with 0 restarts, and the `backend`, `frontend` and `zitadel` applications were `Synced` and `Healthy`.

**Settings.** All 14 Deployments show 10 on each liveness and startup probe. The `preStop` sleeps and the grace periods of the Pods are those of "The Deployments concerned" (120 / 190 s for the five APIs, 5 / 45 s for `identity` and `series-image-processor`, 90 / 120 s for the web and sign-in servers).

**Warnings while starting.** `fan-api` and `fan-api-candidate` each failed their startup probe once, `zitadel-api` six times and `series-image-processor` its readiness probe once, all before the new process listened. None reached the failure threshold, so nothing was restarted.

**Sign-in.** The uptime check "Sign-in token probe" passed all 187 points from 08:45 to 09:12, and "Hosted Login uptime" all 969.

**Load balancer.** The log has no response with a status of 500 or above from 08:55 to 09:12. The backend services of the five web servers have their access log off, so for them the metric `loadbalancing.googleapis.com/https/request_count` was read from 08:50 to 09:12: no backend service that received requests answered with a 5xx. The same metric shows 8 requests with code 0 and 8 with code 405 to `fan-web` at 08:52, before the merge; the same groups of 8 appear at other times of the previous 24 hours. A web server that received no request in that time (the three consoles and the preview lanes) has no data either way.

**Not checked.** No server was made unhealthy in production, so the stop within 15 seconds rests on the measurement under "What was checked".
