A backend task that replaces a mechanism moves the tests of the scenarios it takes over, and marks them with the new requirement and scenario names.

## 1. cloud-provisioning: prepare

- [ ] 1.1 Move `POSTHOG_API_HOST` and `POSTHOG_PROJECT_API_KEY` of `workflow-worker` out of `event-consumer-config`, in base and every overlay. Verify that the rendered prod manifest gives the worker the same two values and names `event-consumer-config` nowhere in its Deployment.
- [ ] 1.2 Run `series-image-consumer` with 1 fixed replica: remove its `ScaledObject`, set `DATABASE_MAX_OPEN_CONNS=3`, keep `maxSurge: 0`. Update the connection table in `src/gcp/components/postgres.ts`. Verify in production, read-only, that one Pod is Ready and the durable `process-series-image` has 0 pending.

## 2. backend: first release, deliveries as workflows (components/infrastructure/backend/process/event-delivery, durable-workflows)

- [ ] 2.1 Migration with `app.record_announcements`, its grants, and the rights of the `series-image-consumer` role on schema `dbos` (design decisions 2, 5). Verify the grants by role, and that a role with only `EXECUTE` registers a receiver, cannot start another workflow and cannot read schema `dbos`.
- [ ] 2.2 The table of receivers and the new `Announcer` (decisions 1, 3), with all 32 events and 40 receivers. Verify the scenarios of "An announcement is recorded with its fact", for one announcement and for many, that an announcement made alone starts before the rest of a list of 1,000 recorded earlier (decision 4), outside a step and inside one, and that the table holds the same event and receiver pairs as the behavior tables it replaces.
- [ ] 2.3 Run the 39 receivers of the worker as workflows that call the existing usecase methods, on the queues of decision 4, and wire what only the event consumer had (fanart.tv, Wikidata, the ticket sale searcher). Verify that a worker of the previous release, started after the new queues are stored, loses no registered delivery: the next worker of this release runs each once. Verify the scenarios of "An announcement reaches each of its receivers at least once under one id", "A delivery that fails for the moment is delivered again" and "Every receiver of an announcement can be run", the redelivery property tests of `internal/adapter/event`, and that a run of an unknown receiver left by an old worker is taken up by the next one.
- [ ] 2.4 Run `process-series-image` in the DBOS application of `series-image-consumer` (decision 5), which also keeps its NATS subscription for this release. Verify "Two processes that run workflows", that two images are never decoded at once while an image that waits for its next try holds up no other, and that the process reports ready only once its queue runs, with a pool of 3 connections.
- [ ] 2.5 The waiting send to PostHog (decision 6). Verify "Product analytics unreachable for an hour" and "Product analytics refuses an event" with an HTTP double of the capture endpoint that answers each result of decision 6, and that the 14 events keep their name, UUID, time and properties.
- [ ] 2.6 Report and delete in both applications, keep the version of the run that `Fork` forks (decision 5), and measure the oldest delivery not started (decision 7), together with the outbox while it exists. Verify "Series image process stopped", a failed image that reaches `workflow.needs_admin` and runs again after a fork, an old image run that is deleted, and a run that an old worker took for a receiver it does not know, which counts as not started. Verify that the log line of the oldest delivery names its receiver, its event and the time it was recorded.
- [ ] 2.7 Carry the trace in the input. Verify the scenarios of "An announcement carries the trace of the work that made it".
- [ ] 2.8 Measure with production's pool of 5 connections: the start limit of `announcements` at which a payment workflow started at the same time is not slowed by more than 1 second, and the time to register a draw of 20,000 entries. Set the limit and record both in design.md.
- [ ] 2.9 Update backend `AGENTS.md` ("Announcements", "Durable workflows"), then merge, run the Stripe Sandbox E2E and release. Verify read-only in production that the migration is applied, that an announcement of each kind that occurred since the release has one successful `receive:*` run per receiver, that PostHog shows the forwarded events, and that no workflow needs an admin.

## 3. cloud-provisioning: remove the event consumer

- [ ] 3.1 Check, read-only in production, that everything is drained as design.md "Migration Plan" step 3 lists. For each message in `POISON`, do the work it stands for by hand, or record why it is not needed. Record the readings in design.md.
- [ ] 3.2 Remove `event-consumer` (base, overlays, `ScaledObject`, `consumer` in `bump-prod-pin.yml`, its image entries) and update the connection table. Verify that the Deployment is gone and that new announcements still get their runs.

## 4. backend: second release, without the outbox and NATS

- [ ] 4.1 Remove the forwarder, `cmd/consumer/main.go`, the NATS subscription of `series-image-consumer`, `internal/infrastructure/messaging`'s watermill and NATS parts, `pkg/eventmsg`, `NATSConfig`, the `consumer` image and the modules. Verify that `go.mod` names neither watermill nor NATS, that no `NATS_URL` is read, and the scenarios of `startup-dependencies` and `health-probes` that changed.
- [ ] 4.2 Merge, release, and verify in production that every workload and CronJob runs it and that the outbox still has 0 rows.
- [ ] 4.3 Migration that drops `watermill_events_outbox` and its grants, and removes it from `schema.sql`. Merge only after 4.2, because a merge applies it at once. Verify that it is applied and that announcements keep being delivered.

## 5. cloud-provisioning: remove NATS and KEDA

- [ ] 5.1 Remove `NATS_URL` from every ConfigMap, then the Stream and Consumer resources. Verify that none is left in the cluster while the NATS controller still runs.
- [ ] 5.2 Remove NATS, its controller and KEDA (ArgoCD applications in every environment, namespaces' manifests, entries in `k8s/init/namespaces.yaml`, comments that name them). Verify that both ArgoCD applications and their Pods are gone, and that no `ScaledObject` was left without its controller.
- [ ] 5.3 In `src/gcp/components/monitoring.ts`, remove the alerts on the poison queue, the JetStream backlog and the event consumer's errors, add the absence condition to the undelivered alert (design decision 7), and correct the texts of the undelivered and goroutine alerts. Verify with `pulumi preview` that three policies are deleted and only these two change.
- [ ] 5.4 Update the runbooks: delete `retire-jetstream-durable.md`; correct `workflow-needs-admin.md`, `incident-triage.md`, `goroutine-leak.md`, `workload-rename.md`, `posthog-secret-rotation.md`, `DEV_VS_PROD_DIFFERENCES.md`, `PROD_BOOTSTRAP_DECISIONS.md` and `k8s/AGENTS.md`. Verify that a search for NATS, JetStream, KEDA and event-consumer finds only records of the past.
- [ ] 5.5 **Owner:** run the production `pulumi up` for 5.3. Verify that the three policies are gone and that the undelivered alert has both conditions.
- [ ] 5.6 **Owner:** approve the deletion of what ArgoCD leaves: the volume `nats-js-nats-0` (10 GiB: copies of announcements at most 7 days old, and of failed ones at most 30 days old, all resolved in 3.1) and the namespaces `nats` and `keda`.

## 6. specification: documents and close out

- [ ] 6.1 Rewrite `docs/event-delivery-design.md` for this design, and correct `docs/organizer-platform-design.md`, `docs/ticketing-platform-roadmap.md`, `docs/analytics/event-catalog.md` and the comment on event consumers in `openspec/config.yaml` and the schema. Verify that a search for outbox, NATS and event consumer finds only records of the past.
- [ ] 6.2 Correct the Purpose of `event-delivery`, `durable-workflows`, `startup-dependencies`, `health-probes`, `trace-propagation`, `database-decisions` and `database-conflicts`, which name the broker or the event consumer. Verify with the same search.
- [ ] 6.3 **Owner:** approve the archive after reading the page of what shipped.
