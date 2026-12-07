# Tasks

## 1. backend

- [x] 1.1 Set `service.instance.id` to the host name in `pkg/telemetry`, with a test of the exported resource annotated `@spec components/infrastructure/backend/process/metrics-export "Two servers of one service"`; CI passes and the PR is merged

## 2. cloud-provisioning

- [x] 2.1 Point the goroutine-leak, workflow-needs-admin and announcement-undelivered alerts at `generic_task`; CI passes and the PR is merged

## 3. Production

- [x] 3.1 Release the backend; verify in prod that new points of `db.pool.active_connections` are on `generic_task` with one series per Pod, and that the collector logs no "Exporting failed" for ten minutes
- [x] 3.2 Prod `pulumi up` (the owner's step); verify the three alert policies filter on `generic_task`
