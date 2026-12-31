## Context

See proposal.md for the motivation. The behaviour is live since liverty-music/cloud-provisioning#1025: the production overlays derive each lane's version from that lane's image tag. Read on 2026-12-31, `/config.json` of the preview address said v1.219.0 and that of the production address v1.218.0. The runbook `docs/runbooks/prod-image-tag-pinning.md` ("Which version each lane reports") describes the mechanism.

## Goals / Non-Goals

**Goals:**

- A refactor of the overlays or of Settings that loses the behaviour fails a test that names the requirement.

**Non-Goals:**

- Another way to derive the version.
- The admin and organizer consoles: they have no preview address.

## Decisions

**1. A requirement of its own in `global/app-shell`, not a longer "The fan web app served from the preview address calls the preview API".** That requirement is about where requests go, and its text is already over 500 characters.

**2. The version row gets its requirement in `route/settings`.** `global/analytics` ("Events state the app's release") calls the release "the same one Settings shows", but no requirement says that Settings shows one. The row reads `releaseVersion` of `/config.json`; no RPC is involved.

**3. The backend's part goes in `backend/process/trace-propagation`, and covers traces only.** The version is an attribute of the process (`service.version`) that its traces carry. The backend's analytics events read the same value (`app_version`), so they need no requirement of their own here. Metrics do not keep it: the collector's metrics exporter copies only the service's name, namespace and instance id to a time series, and no filter adds the version (cloud-provisioning `k8s/namespaces/otel-collector/base/configmap.yaml`; exporter README, `service_resource_labels`). Adding it was rejected: the instance id already tells the two fan APIs apart, and nothing reads metrics by version.

**4. How the scenarios are tested.** `candidate-release-version.test.ts` renders the production overlays with the candidate's tag ahead of the stable one. It checks the `/config.json` each address serves, which covers both scenarios of `global/app-shell`. For the fan API it checks only the Pod's version label today. The process reads `TELEMETRY_SERVICE_VERSION`, which an overlay patch fills from that label, and falls back to `1.0.0` without it. So the test also has to check that every backend Deployment and CronJob reads the variable from the label, which covers both scenarios of `trace-propagation`. That Settings shows the value of `/config.json` is tested in frontend, and that events carry it is tested already (`global/analytics`).

**5. Preview: none.** No product code changes, and nothing is released.

**6. Approval before archive: not needed.** The change alters no screen and stores no data.

## Risks / Trade-offs

- [The render test does not open the preview address] → The two addresses were read by hand after #1025 went live, and the runbook has the command for the next held release.
- [The app reads a kept `/config.json` after a change of only its version] → Every release has a new build, and a new build reads its own configuration (`global/analytics` "First start after a release").
