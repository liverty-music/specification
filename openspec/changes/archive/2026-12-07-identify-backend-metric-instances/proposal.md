## Why

Production drops part of the backend's metrics every minute. The five API server Deployments report under one service name and no process says which instance it is, so their points land on the same time series, and Cloud Monitoring rejects the batch with `Duplicate TimeSeries` or "points were written more frequently than the maximum sampling period" (seen since at least 2026-12-05, about 60 failed exports an hour).

## What Changes

- Every backend process names itself in the metrics and traces it exports (OpenTelemetry `service.instance.id`).
- The three alerts on backend gauges follow the monitored resource the metrics then land on (`generic_task` instead of `generic_node`).

## Capabilities

### New Capabilities

- `components/infrastructure/backend/process/metrics-export`: every backend process records its metrics apart from every other process.

### Modified Capabilities

None.

## Impact

- `backend`: `pkg/telemetry`; ships with the next release.
- `cloud-provisioning`: three alert policies in `src/gcp/components/monitoring.ts`; applied by the prod `pulumi up`.
- Cloud Monitoring: the `workload.googleapis.com/*` metrics of the backend gain the label `service_instance_id`, and new points are on `generic_task`. Past points stay on `generic_node`.
