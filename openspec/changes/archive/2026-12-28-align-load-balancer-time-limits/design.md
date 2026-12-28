## Context

Why the change is needed is in proposal.md. This document first says how the load balancer and a server share a request, then what is wrong today with the evidence, then the decisions.

### The three time limits of the load balancer

The load balancer is a global external Application Load Balancer (`gke-l7-global-external-managed`). Three of its limits meet a limit of the server behind it. Kubernetes sets the second and third through a `GCPBackendPolicy`, one per Service.

| Limit of the load balancer | Value | What the server must do | Otherwise |
|---|---|---|---|
| How long it keeps an idle connection to a server | 600 s, fixed | Keep an idle connection longer | The server closes a connection at the moment the load balancer sends a request on it: 502 or 503 |
| How long it waits for an answer (`timeoutSec`) | 30 s by default | Give up earlier, so that its own error reaches the caller | The caller gets a gateway error instead of Unavailable |
| How long it lets requests finish on a server that is being removed (`drainingTimeoutSec`) | 0 s by default | Keep running at least that long after it is told to stop | Requests in progress are cut off when a Pod is replaced |

The documentation says, read on 2026-12-28:

- [Request distribution](https://docs.cloud.google.com/load-balancing/docs/https/request-distribution), timeout table: the backend HTTP keepalive timeout is "10 minutes (600 seconds)" for backend services; "the backend keepalive timeout value is fixed".
- Same page, backend service timeout: "the default value for the backend service timeout is 30 seconds"; "the backend service timeout doesn't start until the client has sent the complete request"; "While the client is still sending the request, the load balancer closes the request if it receives no data for longer than the backend service timeout."
- Same page, retries: a request without a body that ends in 502, 503 or 504 is retried once, "HTTP POST requests aren't retried", and a retried request leaves one log entry. A page load is therefore mostly protected from a closed connection; an RPC and a login form are not.
- [Configure Gateway resources](https://docs.cloud.google.com/kubernetes-engine/docs/how-to/configure-gateway-resources), connection draining: "The default value is 0, which also disables connection draining."
- [Caddy global options](https://caddyserver.com/docs/caddyfile/options): `idle` "Defaults to 5 minutes".
- [Node.js `http`](https://nodejs.org/api/http.html), `server.keepAliveTimeout`: default "`5000` (5 seconds)". [Next.js CLI](https://nextjs.org/docs/app/api-reference/cli/next) asks for a value larger than the timeout of the proxy in front.

### Every server behind the load balancer today

Live values of production on 2026-12-28 (`gcloud compute backend-services list`, the Deployments, and the measurement below). A value that breaks a rule is bold.

| Server | Idle connection kept | Own limit per request | `timeoutSec` | Draining | Access log |
|---|---|---|---|---|---|
| fan API, and its preview lane | 620 s | 30 s | 60 s | 60 s | on |
| admin, organizer, reception API | 620 s | 30 s | **30 s** | 60 s | **off** |
| webhook server | 620 s | none | 30 s | **0 s** | on |
| web servers (fan and its preview lane, admin, organizer, reception) | **300 s** | none | 30 s | 30 s | off |
| Zitadel API | no limit | none | 30 s | **0 s** | on |
| hosted login (Next.js) | **5 s** | none | 30 s | **0 s** | on |

The images under `cdn.liverty-music.app` come from a backend bucket, which has no server of ours. The backend's other listeners are reached only inside the cluster.

Both reports that started this change are correct. Equal limits are a tie and not a certain failure: the API counts its 30 seconds from the end of the headers and the load balancer from the end of the body, so which of the two answers first depends on a few milliseconds of network time.

### How the limits were measured

One HTTP/1.1 request was sent to a production Pod through `kubectl port-forward`, and the time until the server closed the idle connection was taken. `fan-web`: 301 s. Hosted login: 7 s, and its response header says `Keep-Alive: timeout=5`. The same measurement of the fan API and the Zitadel API gave no usable result, because the computer that measured slept in between. The 620 seconds of the APIs therefore rest on the default in the code and its test (`TestLoad_ServerConfig`), and task 3.5 measures them again, this time with a second request on the idle connection. The Zitadel API creates its server without any idle limit ([`cmd/start/start.go` of v4.23.2](https://github.com/zitadel/zitadel/blob/v4.23.2/cmd/start/start.go#L773)).

After the frontend release (v1.212.6, 2026-12-28), a `fan-web` Pod answered a second request on a connection that had been idle for 605 seconds (same local port, 200).

### What production shows

The load balancer log was searched for the last 30 days, which is all it keeps.

- **No failure is known to come from these causes.** There is no entry with `backend_timeout`. There is one with `backend_connection_closed_before_data_sent_to_client`: a scanner's `GET /appsettings.json` on the preview lane of the fan API on 2026-12-20. That server closed idle connections after 3 seconds then, which backend#1159 changed. The cause of that one entry is likely but not proven.
- **The two 504 of 2026-12-27** are the slow request bodies that backend#1159 fixed.
- **The 503 of the sign-in servers have another cause.** All 62 entries are `failed_to_connect_to_backend` or `failed_to_pick_backend`, and on each of the six days the Pod events or the audit log show the server's only Pod being replaced at that time, mostly because the cluster autoscaler evicted it. Two replicas fix that: `prepare-production-for-public-launch`, task 3.2.
- **The log cannot speak for nine Services.** The admin, organizer and reception APIs and the web servers write no access log. The request metric covers them and shows 502 on two days of the last 42 (reception API on 2026-11-27, preview lane of the fan API on 2026-11-28), both before the log begins, so their cause can no longer be found. The metric counts in steps of 8 and missed failures that the log has, so a zero there proves nothing.

## Goals / Non-Goals

**Goals:**

- One set of rules holds for every server behind the load balancer, and a test finds a server that breaks one.
- The rules survive a refactor, because they are requirements with tests.

**Non-Goals:**

- Removing the 503 while the only Pod of a server is replaced after an eviction (`prepare-production-for-public-launch`).
- Time limits between servers inside the cluster. cloud-provisioning#971 handles the one known case, the telemetry collector.

## Decisions

### 1. The backend's rules live in one capability under `backend/process`

The rules are the same for four APIs with three audiences, and for the webhook server, which has none. The spec tree has a server slot for the fan API only, and one copy per audience would be the same text several times. `backend/process/health-probes` already states rules for "an API server" of any audience, so the new capability `request-time-limits` goes beside it.

The existing `fan/api/server/request-timeout` moves into it. If it stayed, the 30-second limit would be written once for the fan API and be missing for the other three, which is how their load balancer setting was overlooked.

*Alternative:* a new `server` slot for the admin and organizer audiences. Rejected: it changes the spec tree to hold copies of one rule.

The web servers' rule goes to `fan/web/global/page-delivery` and names all four apps, as `app-shell` does for the request timeout of the web apps. The sign-in servers' rules go to `fan/web/global/hosted-login`.

### 2. Three rules for every Service a route names, and a log for those the specs name

1. The server keeps an idle connection for more than 600 seconds.
2. If the server limits a request, `timeoutSec` is larger than that limit.
3. `drainingTimeoutSec` is above 0; the Pod's `preStop` is at least that plus 60 seconds, and its `terminationGracePeriodSeconds` is longer than the `preStop`. The 60 seconds are GKE's estimate of how long the removal takes to reach the load balancer (`add-prod-preview-release`, D9).

A test in cloud-provisioning renders the production manifests, follows every `HTTPRoute` to its Services and checks rules 2 and 3, and rule 1 for the hosted login, whose setting is in this repository. Rule 1 for the APIs and the web servers is tested where their setting is: backend and frontend.

The same test checks that the access log is on for the four APIs with the preview lane, the webhook server and the two sign-in servers, and off for the web servers (decision 5).

D9 already meant rule 3 for "every workload behind the load balancer". It was applied by a list, and the webhook server and Zitadel were not on it. The test therefore starts from the routes and holds no list.

### 3. Values

- **Idle: 620 seconds everywhere.** The value of backend#1159: 600 plus a margin. Caddy was tried with it too, in the image of the Dockerfile: a connection that was idle for 605 seconds still answered.
- **`timeoutSec`: 60 seconds for all four APIs.** The value the fan API has. Lowering the API's limit instead would shorten the time a call may take.
- **The webhook server keeps the default 30 seconds and gets no limit of its own.** Stripe sends an event again after any answer that is not a success, so it makes no difference which side gives up.
- **A body that never finishes ends in DeadlineExceeded over HTTP/2 and in Unavailable over HTTP/1.1.** The read limit and the limit of the call are both 30 seconds, and which one ends first depends on the protocol (`connection_timeout_test.go`). The spec allows both: such a caller has stopped sending, so the code it would receive changes nothing for it.
- **Draining: 60 seconds for the webhook server**, which runs in the fan API's Pod with its 120-second `preStop`, and **30 seconds for the two sign-in servers**, with the web servers' `preStop` of 90 and grace period of 120.

**The sign-in servers cut the `preStop` sleep when a probe fails** (found in the CI review of cloud-provisioning#976). The kubelet runs `preStop` before it restarts a container that failed its liveness or startup probe too ([Container lifecycle hooks](https://kubernetes.io/docs/concepts/containers/container-lifecycle-hooks/)), when the Pod already receives no requests. Their probes set `terminationGracePeriodSeconds: 30`, so such a restart takes no longer than it did before the sleep. The APIs (120-second sleep) and the web servers (90) have had the same delay since `add-prod-preview-release`; it is a follow-up outside this change.

### 4. The hosted login takes its idle timeout from `KEEP_ALIVE_TIMEOUT`

The image starts Next.js's standalone server, which reads the variable in milliseconds. It was tried with the image of v4.23.2: `620000` gives `Keep-Alive: timeout=620`, and a connection that was idle for 605 seconds still answered. The image also has a second server that it uses only when it serves TLS itself, and that one silently ignores a value above 600000. We do not use it (`ZITADEL_TLS_ENABLED` is false), but an upgrade could merge the two, so the check after the release reads the response header and not only the manifest.

### 5. The access log is turned on for the three APIs and left off for the web servers

A `GCPBackendPolicy` without a `logging` section turns the log off. That happened to the admin, organizer and reception APIs when they got a policy for draining, and no document says it was intended. Without the log nobody can tell a gateway error from the API's own, so the log is now a requirement of `request-time-limits` and, for the sign-in servers, of `hosted-login`. The volume is small (about 25,000 requests in 42 days for the three together, by the metric), and the entries hold what the fan API's already do: address, time, method, status and the caller's IP address.

The web servers stay without a log. Their addresses can carry one-time codes in the query (`/verify/callback`, `/auth/callback`), and a log would keep those for 30 days. The webhook server and Zitadel have no policy and therefore write a log today; their new policies keep it on.

### 6. Preview: no

No screen changes. The preview lane uses the same load balancer and servers, but nobody can see an idle timeout by looking at it. The tests and the read-only checks after the release show it.

### 7. Approval before archive: not needed

The change alters no screen, no stored data, no payment and no sign-in rule. Each part is a setting that one revert restores.

## Production check of the cloud-provisioning part (2026-12-28)

cloud-provisioning#976 was merged at 05:06 UTC and ArgoCD had applied it by 05:11.

- `gcloud compute backend-services list`: `timeoutSec` 60 for the four APIs and the preview lane; draining above 0 for every Service a route names; logging on for the APIs, the webhook server and Zitadel, off for the web servers.
- Idle connections: a `fan-api` Pod, the Zitadel API Pod and the hosted login Pod each answered a second request on the same connection after 605 seconds. The hosted login answered `Keep-Alive: timeout=620`, read on the Pod: the public address speaks HTTP/2, which has no such header.
- The sign-in token probe did not fail once. The load balancer log has one 503 from the sign-in servers, at 05:08:35, `failed_to_connect_to_backend`, the second the old hosted login Pod was told to stop. That Pod still ran the old spec without a `preStop`; the hosted login uptime check recorded the same one request.
- Not observed yet: the `preStop` sleep and the draining of the new sign-in Pods, which take effect the next time a Pod is replaced.

## Risks / Trade-offs

- [The merge in cloud-provisioning restarts both sign-in servers] → A new Pod is ready before the old one stops (`maxUnavailable` rounds to 0 with one replica). The production sign-in check runs through it.
- [An old and a new Zitadel Pod now overlap for up to two minutes, each with 4 database connections] → The budget in `src/gcp/components/postgres.ts` already counts every pool twice during a release: 30 of 37.
- [Draining does not help when the only Pod is evicted, and a Spot node gives less time than the grace period] → Known limit until there are two replicas; see "What production shows".
- [Idle connections stay open longer and use memory] → Only the load balancer and the cluster connect to these servers, so their number is small.

## Migration Plan

`.openspec.yaml` sets `retire_capabilities: true`, so that the archive deletes the emptied spec `fan/api/server/request-timeout`.

The three repositories do not depend on each other. frontend ships with a release, cloud-provisioning on merge, backend needs no release. To roll back, revert the pull request of the repository concerned.
