## Context

The backend pushes OTLP to the in-cluster OpenTelemetry Collector, whose `googlecloud` exporter writes to Cloud Monitoring. The exporter maps a resource with `service.name` and `service.instance.id` to the `generic_task` monitored resource, and one without the instance id to `generic_node`, whose `node_id` comes from `host.id` or `host.name`. The backend sets neither, so every process of a service writes to one series.

## Decisions

1. **`service.instance.id` is the host name**, which in Kubernetes is the Pod name. OpenTelemetry's service conventions require the triplet of namespace, name and instance id to be unique, and its Kubernetes guidance derives the id from the Pod's name. A readable id also takes a responder from an alert to the Pod. A process that cannot read its host name fails to start.
2. **Alerts move to `generic_task` in the same change.** A threshold filter names one resource type, so the three alerts on `generic_node` would stop seeing data without any error.

Rejected: `host.name` alone keeps `generic_node` and the alerts unchanged, but it identifies a machine, not a service instance, which is the attribute the conventions define for this.

## Risks / Trade-offs

- Between the release and the prod `pulumi up`, the three alerts see no data. There are no users, and the apply follows the release at once.
- Each new Pod starts new series, jobs included. Cloud Monitoring charges by ingested points, which this does not multiply beyond the points now rejected.
- Adding a label to an existing user-defined metric is supported by Cloud Monitoring; the production check confirms the writes are accepted.
