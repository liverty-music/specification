A backend task that replaces a mechanism moves the tests of the scenarios it takes over, and marks them with the new requirement and scenario names.

## 1. specification: the call that decodes an image

- [x] 1.1 Add `rpc.backend.series_image.v1.SeriesImageService.RenderVariant` (design decision 5), following `proto/AGENTS.md` and the `rpc-design` skill. The request holds the original, at most 10 MiB, and which variant to make (thumb or large); the response holds that variant. Verify with `buf lint` and `buf breaking`, merge, release, and see that BSR generated the Go code.

## 2. cloud-provisioning: a service account for the workflow worker

- [x] 2.1 Pulumi: service account `workflow-worker` with the project roles the worker uses today through `fan-api`, its database user, and `objectAdmin` on both buckets. `fan-api` gets nothing new. Verify with `pulumi preview` that resources are only added.
- [x] 2.2 **Owner:** run the production `pulumi up` for 2.1. Verify that the database user exists.
- [x] 2.3 Move `POSTHOG_API_HOST` and `POSTHOG_PROJECT_API_KEY` of `workflow-worker` out of `event-consumer-config`, in base and every overlay. Verify that the rendered prod manifest gives the worker the same two values and names `event-consumer-config` nowhere in its Deployment.

## 3. backend: first release, the image process (components/infrastructure/backend/process/series-image-isolation)

- [x] 3.1 Migration that gives the database role `workflow-worker` the rights the role `fan-api` has on schemas `app`, `dbos` and `musicbrainz`. Merge only after 2.2, because the grants skip a role that does not exist. Verify the grants by role, and that the two roles have the same ones.
- [x] 3.2 The process and image `series-image-processor`: a Connect server with `RenderVariant` over the existing libvips code, health probes, one decoding at a time, a request limit of 10 MiB. Its configuration reads no database, storage or secret setting. Verify the scenarios "Two images at once" and those of `components/usecase/series-image/process` "Only safe images become variants" against the running server in the libvips test image.
- [x] 3.3 Add the image to `deploy.yml` and the release, merge and release. Verify that the image of the release exists.

## 4. cloud-provisioning: deploy the image process, switch the worker's service account

- [x] 4.1 Deploy `series-image-processor`: 1 replica, 1 GiB memory limit (design decision 5 has the measurement), no service account token, no secret, the NetworkPolicy of design decision 5, its pin in `bump-prod-pin.yml`, its ERROR alert entry. Verify that it is Ready.
- [x] 4.2 Run `workflow-worker` as service account and database user `workflow-worker`, with both bucket names and `SERIES_IMAGE_SERVICE_URL`. Verify in production that the worker is Ready, that its scheduled workflows succeed and that no workflow needs an admin.
- [x] 4.3 From a shell in the production Pod of `series-image-processor`, or a debug container in it, verify that the database, the storage, the metadata server, the identity service and the internet cannot be reached, and from another Pod that the processor cannot be reached.

## 5. backend: second release, deliveries as workflows (components/infrastructure/backend/process/event-delivery, durable-workflows)

- [x] 5.1 Migration with `app.record_announcements` and its grants (design decision 2), and the new `Announcer` that calls it, outside a workflow step and inside one. Verify the scenarios of "An announcement is recorded with its fact", for one announcement and for many, the grants by role, that a role with only `EXECUTE` can start no other workflow and cannot read schema `dbos`, and that the names in the function equal the Go constants.
- [x] 5.2 `deliver-announcement` and the table of receivers (decisions 1, 3, 4), with all 32 events and 40 receivers. Verify the scenarios of "An announcement reaches each of its receivers at least once under one id", that an announcement made alone starts before the rest of a list of 1,000 recorded earlier, that a worker stopped between two receivers starts each once, and that the table holds the same event and receiver pairs as the behavior tables it replaces.
- [x] 5.3 Run the receivers as workflows with the steps of decision 1, on the queues of decision 4; keep the methods the old consumers call, and wire what only the event consumer had (fanart.tv, Wikidata, the ticket sale searcher). Verify that a worker of the previous release, started after the new queues are stored, loses no recorded announcement: the next worker of this release runs each receiver once. Verify that a worker stopped between the answer of another service and its storing asks that service once, for each of the three receivers that ask one, that a failed search for one performer of a concert neither repeats nor stops the search for another, that two fans who start tracking at the same time pay one search, and that a search that fails for the moment is tried 3 times. Verify the scenarios of "A delivery that fails for the moment is delivered again" and the redelivery property tests of `internal/adapter/event`.
- [x] 5.4 `process-series-image` in the worker with the five steps of decision 5, the client of `RenderVariant`, the one place for an image, and `SeriesImage.ReplaceCover` that keeps a newer cover. Verify the scenarios of `components/usecase/series-image/process` through the client and of `components/entity/series-image/replace-cover`, also with two switches at the same time; "Image process stopped" and "Image process stopped for more than an hour" of `series-image-isolation`; a worker stopped after each of the five steps, for an image that becomes the cover, one that lost to a newer cover and one whose Series is gone; that no step record holds image bytes; that five images waiting at once never put two originals in memory; and the memory peak of the worker with those five originals of 10 MiB while other workflows run; raise its limit when the peak is over 200 MiB.
- [x] 5.5 Measure with production's pool of 5 connections: the start limits of `announcements` and `deliveries` at which a payment workflow started at the same time is not slowed by more than 1 second, and the time to record a draw of 20,000 entries. Set the limits and record both in design.md.
- [x] 5.6 The waiting send to PostHog (decision 6). Verify "Product analytics unreachable for an hour" and "Product analytics refuses an event" with an HTTP double of the capture endpoint that answers each result of decision 6, and that the 14 events keep their name, UUID, time and properties.
- [x] 5.7 Measure the oldest announcement or delivery not started (decision 7), together with the outbox while it exists. Verify the scenarios of "A delivery that does not start is reported" that have a test, a run that an old worker took under a name it does not have, which counts as not started, and that the log line names the event, the time it was recorded and the receiver when there is one.
- [x] 5.8 Carry the trace in the input. Verify the scenarios of "An announcement carries the trace of the work that made it".
- [x] 5.9 Turn a photo upright by its EXIF orientation before the metadata is removed, in the variants of a SeriesImage and in the artist hero (found while writing the tests of 5.4: a photo taken with the phone upright was served lying on its side). Verify the scenario "Photo taken with the phone upright" with a test that fails without the turn.
- [x] 5.10 Update backend `AGENTS.md` ("Announcements", "Durable workflows"), then merge, run the Stripe Sandbox E2E and release. Verify read-only in production that the migration is applied, that an announcement of each kind that occurred since the release has one successful `deliver-announcement` run and one successful `receive:*` run per receiver, that PostHog shows the forwarded events, and that no workflow needs an admin.

## 6. cloud-provisioning: remove the consumers

- [x] 6.1 Check, read-only in production, that everything is drained as design.md "Migration Plan" step 6 lists. For each message in `POISON`, do the work it stands for by hand, or record why it is not needed. Record the readings in design.md.
- [ ] 6.2 Remove `event-consumer` and `series-image-consumer` (base, overlays, both `ScaledObject`s, `consumer` and `series-image-consumer` in `bump-prod-pin.yml`, their image entries) and update the connection table. Verify that both Deployments are gone and that new announcements still get their runs.

## 7. backend: third release, without the outbox and NATS

- [ ] 7.1 Remove the forwarder, the usecase methods only the old consumers called, `cmd/consumer/main.go`, `cmd/consumer/series-image-consumer`, `internal/infrastructure/messaging`'s watermill and NATS parts, `pkg/eventmsg`, `NATSConfig`, the `consumer` and `series-image-consumer` images and the modules. Verify that `go.mod` names neither watermill nor NATS, that no `NATS_URL` is read, and the scenarios of `startup-dependencies` and `health-probes` that changed.
- [ ] 7.2 Merge, release, and verify in production that every workload and CronJob runs it and that the outbox still has 0 rows.
- [ ] 7.3 Migration that drops `watermill_events_outbox` and its grants, removes it from `schema.sql`, and revokes every right of the role `series-image-consumer`, so that the role can be deleted. Merge only after 7.2, because a merge applies it at once. Verify that it is applied and that announcements keep being delivered.

## 8. cloud-provisioning: remove NATS and KEDA

- [ ] 8.1 Remove `NATS_URL` from every ConfigMap, then the Stream and Consumer resources. Verify that none is left in the cluster while the NATS controller still runs.
- [ ] 8.2 Remove NATS, its controller and KEDA (ArgoCD applications in every environment, namespaces' manifests, entries in `k8s/init/namespaces.yaml`, comments that name them). Verify that both ArgoCD applications and their Pods are gone, and that no `ScaledObject` was left without its controller.
- [ ] 8.3 In Pulumi, remove the service account, database user and bucket rights of `series-image-consumer`. In `src/gcp/components/monitoring.ts`, remove the alerts on the poison queue, the JetStream backlog and the errors of the two consumers, add the absence condition to the undelivered alert (design decision 7), and correct the texts of the undelivered and goroutine alerts. Verify with `pulumi preview` that only these resources and four policies are deleted and only the two policies change.
- [ ] 8.4 Update the runbooks: delete `retire-jetstream-durable.md`; correct `workflow-needs-admin.md`, `incident-triage.md`, `goroutine-leak.md`, `workload-rename.md`, `posthog-secret-rotation.md`, `DEV_VS_PROD_DIFFERENCES.md`, `PROD_BOOTSTRAP_DECISIONS.md` and `k8s/AGENTS.md`. Verify that a search for NATS, JetStream, KEDA, event-consumer and series-image-consumer finds only records of the past.
- [ ] 8.5 **Owner:** run the production `pulumi up` for 8.3. Verify that the four policies are gone and that the undelivered alert has both conditions.
- [ ] 8.6 **Owner:** approve the deletion of what ArgoCD leaves: the volume `nats-js-nats-0` (10 GiB: copies of announcements at most 7 days old, and of failed ones at most 30 days old, all resolved in 6.1) and the namespaces `nats` and `keda`.

## 9. specification: documents and close out

- [ ] 9.1 Rewrite `docs/event-delivery-design.md` for this design, and correct `docs/organizer-platform-design.md`, `docs/ticketing-platform-roadmap.md`, `docs/analytics/event-catalog.md` and the comment on event consumers in `openspec/config.yaml` and the schema. Verify that a search for outbox, NATS and event consumer finds only records of the past.
- [ ] 9.2 Correct the Purpose of `event-delivery`, `durable-workflows`, `startup-dependencies`, `health-probes`, `trace-propagation`, `database-decisions` and `database-conflicts`, which name the broker or the event consumer. Verify with the same search.
- [ ] 9.3 **Owner:** approve the archive after reading the page of what shipped.
