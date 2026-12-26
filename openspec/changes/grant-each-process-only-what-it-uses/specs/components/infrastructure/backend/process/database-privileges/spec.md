## Purpose

Limits what each backend process can do in the database to what its own work uses, so that taking over one process does not open the data and the actions of the others.

## ADDED Requirements

### Requirement: Each process has a database identity of its own

Every backend process that uses the database SHALL sign in to it under an identity no other kind of process uses: each API, the workflow worker and each scheduled job. Two jobs that run the same program SHALL be one kind of process.

#### Scenario: Two scheduled jobs run

- **WHEN** the job that refreshes venue coordinates and the job that sends sale reminders connect to the database
- **THEN** each is signed in under its own identity, and a privilege given to one does not reach the other

### Requirement: A process holds only the database privileges its work uses

A backend process SHALL be able to read, add to and delete from only the tables its work reads, adds to and deletes from, and to change only the columns its work changes. The database SHALL refuse everything else. A table that is added later SHALL be reachable by no process until the process that uses it is given the privilege.

The records of the workflow engine SHALL be reachable by the workflow worker alone, which may read, add, change and delete them, and may not alter their structure.

#### Scenario: Process changes data outside its work

- **WHEN** the fan API tries to change a Settlement
- **THEN** the database refuses, and the Settlement is unchanged

#### Scenario: Process changes a column outside its work

- **WHEN** the job that refreshes venue coordinates tries to change the name of a Venue
- **THEN** the database refuses, and the Venue is unchanged

#### Scenario: Process reads data outside its work

- **WHEN** a scheduled job other than the one that sends sale reminders tries to read a User
- **THEN** the database refuses

#### Scenario: Table added

- **WHEN** a migration adds a table and gives no process a privilege on it
- **THEN** every backend process that tries to read it is refused

#### Scenario: Process writes the records of the workflow engine

- **WHEN** an API server or a scheduled job tries to read or write a workflow record directly
- **THEN** the database refuses

### Requirement: A process starts only the workflows of its own duties

An API server or a scheduled job SHALL be able to start only the workflows its work starts, and to read the result of only those. The database SHALL refuse the start of any other workflow.

#### Scenario: Workflow of its duties

- **WHEN** the admin console API starts the refund of an Order and waits for it
- **THEN** the workflow worker runs the refund once, and the admin console API gets its result, or the kind of error it failed with

#### Scenario: Workflow of another process

- **WHEN** the fan API or the organizer console API tries to start the refund of an Order
- **THEN** the database refuses, and no refund runs

#### Scenario: Result of another process's workflow

- **WHEN** the organizer console API asks for the result of a refund by its id
- **THEN** it gets nothing, as if no such workflow existed

### Requirement: An API process serves only its own audience

The process of one API (fan, admin console, organizer console, reception) SHALL accept calls for that API alone. The calls of the sign-in service and the payment provider SHALL be accepted by the fan API's process alone.

#### Scenario: Call for another audience

- **WHEN** a call for the admin console API reaches the process of the reception API from inside the cluster
- **THEN** nothing answers it, because the process does not serve the admin console API

### Requirement: A difference between use and privilege is caught before it reaches production

A change in which a process uses a privilege it does not hold, or holds one it does not use, SHALL fail the checks before it is merged, and the failure SHALL name the process and the privilege. A privilege that only the running release still uses MAY stay until the next release, when the change lists it as such.

#### Scenario: Code uses a new table

- **WHEN** a change makes the fan API read a table it does not read today, without giving it the privilege
- **THEN** the check fails and names the fan API, the table and the missing privilege

#### Scenario: Code stops using a table

- **WHEN** a change removes the last use of a table by the fan API and neither takes the privilege away nor lists it
- **THEN** the check fails and names the surplus privilege

#### Scenario: Use that cannot be determined

- **WHEN** a change adds a database statement whose text the check cannot determine
- **THEN** the check fails and names the statement

### Requirement: A refused statement is reported

An admin SHALL be alerted within 10 minutes when the database refuses a statement of a backend process because it lacks the privilege. Such a refusal means a missing privilege or a process that does something outside its work.

#### Scenario: Statement refused in production

- **WHEN** the database refuses a statement of a scheduled job for a missing privilege
- **THEN** an admin is alerted within 10 minutes, and the alert names the identity of the job
