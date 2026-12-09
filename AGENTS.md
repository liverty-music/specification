<poly-repo-workspace>
  <description>
    Liverty Music poly-repo workspace: four GitHub repositories worked on side by
    side, locally or in Claude Code on the web. Each repo's AGENTS.md contains
    detailed coding conventions. Read the target repo's AGENTS.md before making changes.
    All planning (OpenSpec specs and changes) lives in this repository, which is
    registered as the OpenSpec store `openspec-store`. backend, frontend and
    cloud-provisioning carry no planning of their own: their `openspec/config.yaml`
    declares `store: openspec-store`, so every `openspec` command run there resolves here.
  </description>

  <structure>
    liverty-music/
    ├── specification/         ← OpenSpec store "openspec-store" (.openspec-store/store.yaml)
    │   ├── openspec/changes/ ← Ongoing changes (proposals, designs, specs, tasks)
    │   ├── openspec/specs/   ← The latest specs: stories/ + components/{entity,usecase,adapter,infrastructure}/
    │   └── proto/            ← Protobuf entity / RPC schema
    ├── backend/               ← Go implementation (Connect-RPC services)
    ├── frontend/              ← Aurelia 2 PWA
    └── cloud-provisioning/
        ├── src/               ← Pulumi code (GCP, Cloudflare, GitHub resources)
        └── k8s/               ← Kubernetes manifests (Kustomize base/overlays)
  </structure>

  <workflow>
    The procedure is README.md "Development workflow"; this is its outline.
    1. Plan here: /opsx:propose <change>, tasks split by repository, plan PR,
       merge. After it merges, the plan-change skill (from step 5.3) syncs the
       store and offers the implementation session, however the PR was opened.
    2. ONE session implements and closes out the change. It holds the change's
       worktree in every affected repository (plan-change step 6 creates them),
       runs /opsx:apply through every task in task order, merge, Release and the
       production check, then closes the change out (README step 5:
       /opsx:verify, every valid finding fixed, the archive PR merged, the store
       synced). It reads a repository's AGENTS.md before working there and stops
       only for a question the owner must answer.
    3. Proto first when the contract changes: this repository's PR merges, a
       GitHub Release triggers BSR generation, then backend and frontend
       consume the types (their AGENTS.md "Cross-repo workflow").
    Cloud (a Claude Project with all four repositories): the environment setup
    script installs the OpenSpec CLI, each thread registers the store first
    (README "Cloud"), and no repository hooks run, so run `make check` before
    committing; CI is the gate.
  </workflow>

  <release-process>
    1. Create PR to specification/main → ci.yml validates
    2. Merge PR to main
    3. Create GitHub Release (tag: vX.Y.Z) → buf-release.yml pushes to BSR
    4. BSR publishes generated code for downstream consumers
    5. Backend/frontend update deps to consume new types
  </release-process>

  <constraints>
    <forbidden repo="specification">buf push — CI-only via buf-release.yml on Release publish</forbidden>
    <forbidden repo="specification">buf generate — BSR handles remote generation</forbidden>
    <forbidden repo="backend">Local protobuf code generation — use BSR remote gen via go get</forbidden>
  </constraints>
</poly-repo-workspace>

<poly-repo-context repo="specification">
  <responsibilities>Protocol Buffers schema repository. Defines entity and RPC interfaces
  using Buf. Single source of truth for API contracts consumed by backend and frontend.
  Also the OpenSpec store `openspec-store`: hosts every spec and change for all repos.</responsibilities>
</poly-repo-context>

<agent-rules>

## Pre-commit Hooks

If a breaking change is intentional, add the `buf skip breaking` label to the PR.

## Architecture

- **Entity layer** (`entity/v1/`): Pure data types. No service logic. Every domain concept gets a wrapper message (e.g., `UserId` wraps `string` with UUID validation) — never use raw primitives for domain types.
- **RPC layer** (`rpc/*/v1/`): Service definitions that import entity types. Follow Google AIP resource-oriented patterns.

### Key Design Conventions

- **Validation**: Uses `buf.validate` (protovalidate) for field-level constraints. All required fields are annotated.

### Code Generation

Generated code is hosted on BSR at `buf.build/liverty-music/schema`. Do not commit a `gen/` directory. Consumers install generated packages via `go get` or `npm install` from BSR.

## OpenSpec Workflow

This repo is the OpenSpec **store** `openspec-store` (identity file: `.openspec-store/store.yaml`). Every change and spec for backend, frontend, cloud-provisioning and this repo lives under `openspec/` here; the other repos only carry a pointer (`openspec/config.yaml` with `store: openspec-store`). Changes follow the artifact workflow (proposal → design → specs → tasks) via the `/opsx:*` commands.

- **Inside this repo** commands resolve to the local `openspec/` root as usual. **Anywhere else** they resolve through the store registry; pass `--store openspec-store` when in doubt. The `Using OpenSpec root: openspec-store` banner confirms which root is in use.
- **Registration and setup** are in README "Local setup" and "Cloud"; `openspec doctor` reports a missing registration. Keep the registered checkout on `main`: OpenSpec never pulls.
- **This checkout is the shared store.** `/opsx:apply` from any repository writes a change's progress (`tasks.md`, `design.md`) here on `main`, uncommitted, through the store pointer; several changes are in flight in this working tree at once, one folder each. Branch work (plan PR, proto PR, archive) happens in a worktree, and the archive is made by the session that implemented the change (README "Lifecycle of a change", "Branch work in this repository"). Never run what would discard or sweep up other changes' progress here: `git stash`, `git reset --hard`, `git checkout -- .` / `git restore .`, `git clean`, `git add -A` / `git add .`, a branch switch or `git pull` (update with `git fetch origin && git merge --ff-only origin/main`). Locally the `store-branch-guard` hook blocks them.
- **Sharing is plain git.** OpenSpec never pulls or pushes; commit and push planning like code, and review it via PRs on this repo.
- **Plan PR bodies show real spec diffs**: see `openspec/AGENTS.md`.
- **CI gate (the `openspec-checks` job of `.github/workflows/ci.yml`, part of the required `CI Success`)** runs on every PR, whatever it touches: `openspec validate --specs`, `scripts/check-spec-layout.py`, `openspec validate <change> --strict` for each change the PR touches (deferred with a notice while its delta specs are not written yet, so a proposal-only PR passes and an in-progress change on `main` never blocks unrelated PRs), and, for every change archived in the PR, that all tasks are checked and that `scripts/check-scenario-coverage.py` finds an `@spec`-annotated test for each ADDED/MODIFIED scenario on the implementing repositories' `main` (or an `@spec-manual` exemption). It is the only gate in cloud threads, where repository hooks do not run.

### Spec tree

The spec tree layout and writing rules are in `openspec/AGENTS.md` (authoritative: the `liverty-clean-arch` schema's `specs` instruction).

- Only product behavior belongs in a spec. CI, deployment, code conventions and implementation design go in the change's `design.md` or outside OpenSpec. Subjects are entities, interfaces, routes, surfaces and ubiquitous-language nouns, never implementation types or file paths; thresholds are numbers.

## Pre-implementation Checklist

Before modifying `.proto` files, follow the checklist in `proto/AGENTS.md`.

## Review criteria (flag violations)

- Domain concepts are wrapper messages with protovalidate (`UserId`, `VenueName`…), never bare `string`/`int` (cf. `entity/v1/*.proto`).
- `entity/v1/` holds pure data types (no service logic); `rpc/*/v1/` imports entities and follows Google AIP, except where the `rpc-design` skill (`.claude/skills/rpc-design/SKILL.md`) differs.
- One timestamp naming rule for every layer (spec, proto, DB, Go, TS): the present-tense verb of the moment it records, followed by `time` in the layer's case (spec `sign time`, proto and DB `sign_time`, Go `SignTime`, TS `signTime`; proto type `google.protobuf.Timestamp`, AIP-142), never `_at` and never a past participle (`signed_time`). Only the last word before `time` is the verb; words before it name what the moment is about and keep their own form (`sold_email_send_time` is the send time of the "sold" email). When the present tense reads badly, use another verb that reads well and means the same (`find_time`, not `discover_time`; `sell_time`, not `sold_time`). Creation time is `create_time` (AIP-148). Names an external system defines (Stripe or Zitadel JSON keys) stay as they are on the wire. A timestamp field exists only when a spec requirement reads it.
- RPC names follow the `rpc-design` skill (`.claude/skills/rpc-design/SKILL.md`). In short:
  - Services are entity names, and their standard methods take and return only their own resource.
  - Standard methods are bare verbs with matching messages (`TicketService.List(ListRequest)`), never `GetMyTickets`, `ListTickets`, `Get<Noun>` or `Update<Field>`.
  - `Get` takes the resource's own id. `ListBy<Key>` names a required request field (`ListByEvent`). `Set<Attribute>` replaces one attribute.
  - The caller is never named: no `user_id` on a fan's own request.
  - Packages name the caller: `rpc.<entity>.v1` (fan), `rpc.admin.`, `rpc.organizer.`, `rpc.scanner.`, and `rpc.backend.` for calls between backend workloads inside the cluster. `rpc.internal.` is a violation (Go cannot import the generated package).
  - Other operations are domain verbs (`Publish`, `Withdraw`, `Follow`).
- Message, field, file and RPC names use entity names from `openspec/specs/components/entity/` (the ubiquitous language). A term no entity defines ("holder", "device key") is a violation: use the entity's name, or raise the missing entity.
- The Organizer's people and accounts use the entity vocabulary (`rpc-design` skill, "Vocabulary traps"): "Organizer" is the business in any letter case, a person using the organizer console is a member, owner is a member's role, their account is an identity in the Organizer's Organization, and Liverty Music staff are admins. "tenant", "operator", "seller", "buyer" and "applicant" are violations; `scripts/check-forbidden-words.py` rejects them in proto, docs and specs.

</agent-rules>
