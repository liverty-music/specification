<poly-repo-workspace>
  <description>
    Four GitHub repositories worked on side by side under `liverty-music/`, locally or in
    Claude Code on the web: `specification` (proto schema and all planning), `backend` (Go,
    Connect-RPC), `frontend` (Aurelia 2 PWA) and `cloud-provisioning` (Pulumi, Kubernetes
    manifests). Read the target repo's AGENTS.md before making changes.
  </description>

  <workflow>
    README.md "Development workflow" is the procedure for a change, local and
    cloud; the change-workflow skill runs its steps. When the contract changes, proto
    comes first: this repository's PR merges, a GitHub Release (tag vX.Y.Z) runs
    buf-release.yml, BSR generates the code, then backend and frontend upgrade to it.
  </workflow>

  <constraints>
    <forbidden>buf push and buf generate, and a committed gen/ directory: only
    buf-release.yml pushes, and BSR generates the code (buf.build/liverty-music/schema)</forbidden>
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

## OpenSpec Workflow

This repo is the OpenSpec **store** `openspec-store` (identity file: `.openspec-store/store.yaml`). Every change and spec for backend, frontend, cloud-provisioning and this repo lives under `openspec/` here; the other repos only carry a pointer (`store:` in their `openspec/config.yaml`). Changes follow the artifact workflow (proposal → design → specs → tasks) via the `/openspec-*` skills.

- **Which checkout a command uses.** Inside this repo or one of its worktrees, that checkout's own `openspec/`. In a code repository, the `specification` checkout that checkout or worktree is bound to (`checkout: dedicated`; `openspec store bind`). The `Using OpenSpec root` banner names it, and `openspec doctor` reports a missing binding. Setup is in README "Local setup" and "Cloud".
- **A change lives in its own worktree** (`.claude/worktrees/<change>`, branch `worktree-<change>`) from propose to archive: its progress (`tasks.md`, `design.md`) is committed there. The main checkout stays on `main` and only follows `origin/main` (`git fetch origin && git merge --ff-only origin/main`); write nothing in it (README "Lifecycle of a change").
- **Steps at a fixed point of a change** (create, apply, archive) are lifecycle actions in `openspec/config.yaml`. The skills get them from `openspec instructions`; follow them where they say so.
- **`.agents/skills/openspec*` is generated** by the pinned CLI, and CI rejects an edit. Put our own rules in `openspec/config.yaml` or the schema (README "Upgrading OpenSpec").
- **Sharing is plain git.** OpenSpec never pulls or pushes; commit and push planning like code, and review it via PRs on this repo.
- **Plan PR bodies show real spec diffs.** When a change carries `MODIFIED`, `REMOVED` or `RENAMED` requirements, append the part of `openspec show <change> --diff` from `Specifications Changed (diffs)` onward to the PR body inside a collapsed `<details>` block: the PR's file diff only shows the delta file, not what it changes in the main spec. Skip it for changes that only add requirements. Refresh it with `gh pr edit` whenever the artifacts change during review.
- **CI gate**: the `openspec-checks` job of `.github/workflows/ci.yml`, part of the required `CI Success`; in cloud threads it is the only gate. A change can be archived only when every task is checked and each ADDED or MODIFIED scenario has an `@spec`-annotated test on the implementing repositories' `main` (or an `@spec-manual` exemption).

### Spec tree

The `specs` instruction of the `liverty-clean-arch` schema (`openspec/schemas/liverty-clean-arch/`) is the authoritative description of the tree and the writing rules. In short:

- `specs/stories/<story>/`: one user goal, named as a verb phrase, verified end to end.
- `specs/components/entity/<entity>/`: the ubiquitous language; language-independent, proto, Go and TS are derived from it. Write entities first.
- `specs/components/usecase/<entity>/<method>/`: one exported usecase method each.
- `specs/components/{adapter,infrastructure}/<audience>/<web|api>/.../<component>/`: outer layers, always from one audience's point of view (`fan`, `admin`, `organizer`); flows that cross audiences are stories.
- `scripts/check-spec-layout.py` (pre-commit and CI) rejects any spec outside this layout.
- A requirement text is at most 500 characters; split a longer one by behavior (`rules.specs` in `openspec/config.yaml`).

- Only product behavior belongs in a spec. CI, deployment, code conventions and implementation design go in the change's `design.md` or outside OpenSpec. Subjects are entities, interfaces, routes, surfaces and ubiquitous-language nouns, never implementation types or file paths; thresholds are numbers.
- A behavior the system must keep that no fan or caller sees directly (what it checks at startup, its health probes, its log format) is still product behavior when losing it would harm them, such as charging a price other than the one shown: write it as a requirement with scenarios and a test. A startup wait kept only in an archived `design.md` was once removed by a refactor unnoticed.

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
