# liverty-music/specification

A repository for managing application entity and API definitions using Protocol Buffers with Buf Schema Registry (BSR) for remote code generation.

## Development workflow (all liverty-music repositories)

This repository is also the **OpenSpec store** `openspec-store`: every spec and change for `specification`, `backend`, `frontend` and `cloud-provisioning` lives under [`openspec/`](openspec/). The other three repositories only carry a pointer (`openspec/config.yaml` with `store: openspec-store`), so any `openspec` command run there resolves here. The workflow below needs nothing beyond [Claude Code](https://code.claude.com/docs), the [OpenSpec CLI](https://github.com/Fission-AI/OpenSpec) and `gh`, and works the same on a laptop and in Claude Code on the web.

### Lifecycle of a change

A change has **one `specification` worktree from propose to archive**: `.claude/worktrees/<change>` on branch `worktree-<change>`. Its proposal, its progress and its archive are committed there. This checkout, the registered store, stays on `main` and only follows `origin/main`. Run every `openspec` command of a change inside its worktree without `--store`; from a code repository, or with `--store`, OpenSpec reads and writes the store checkout instead.

Locally the steps run by themselves once you type `/opsx:propose`; the [`change-workflow` skill](.claude/skills/change-workflow/SKILL.md) has the commands.

1. **Plan:** `/opsx:propose <change>` writes `openspec/changes/<change>/` (proposal, design, delta specs, tasks) in the change's worktree. `tasks.md` is split by repository, in the order the work must happen. Right after it, the plan PR, a second review and a page that explains the plan are made in parallel, and the owner is asked for OK. The `openspec-checks` job of the *CI* workflow validates the PR (merging waits for it), and a change that modifies existing requirements carries `openspec show <change> --diff` in the PR body.
2. **Implement:** on the owner's OK the PR merges and one Claude session per repository starts, each in that repository's directory so that its `CLAUDE.md`, skills and settings load. They work one at a time, in `tasks.md` order: each checks off its tasks in the change's worktree, commits, and messages the session whose task is next. Each carries its tasks through PR and merge, and through the Release and the production check when the PR needs a release (step 5).
3. **Proto first** when the contract changes: the `specification` PR merges, a GitHub Release (`vX.Y.Z`) triggers BSR generation, then `backend` / `frontend` consume the generated types. Their sessions take their turn after it, in `tasks.md` order; the rules are in the "Cross-repo workflow" section of `backend` and `frontend` AGENTS.md.
4. **Open the implementation PRs.** Every PR fills the *OpenSpec Traceability* section of its template (`OpenSpec-Change`, store commit). Merge order: `specification` → Release/BSR → `backend` / `frontend`; `cloud-provisioning` is independent.
5. **Close out**, in the `specification` session, once every task is checked. Before archiving:

   - **Every PR that changes what production runs has shipped.** List every PR that cites the change (its `OpenSpec-Change` field) or was merged while the change was worked on, including follow-ups such as copy or dependency fixes. For each one in a repository that ships releases, `git tag --contains <merge-sha>` names a release, and that release was checked in production. A PR with no release is released and checked first. Only a PR that leaves the released images as they are needs no release: its files are tests, stories, documents no image contains (the organizer guide is in one) or workflows that build no image. When that is not clear, release it. `/opsx:verify` reads only the code, so it does not check this.
   - **Run `/opsx:verify <change>`** and fix every valid finding before the archive, whatever its severity (CRITICAL, WARNING or SUGGESTION). Fix it in the repository that owns it; work the change did not plan is added to its tasks first. A finding that is not valid is answered with the evidence.
   - **Get the owner's approval** when the change's `design.md` says it needs it (it alters the UI, is high risk or is complex) and the owner has not already approved it on the preview hostname.

   Then archive in the change's worktree. A hook checks `openspec validate --strict`, unchecked tasks and scenario coverage when `openspec archive` runs; it does not replace the steps above.

   ```bash
   S=<path-to-this-checkout>
   cd "$S/.claude/worktrees/<change>"
   git fetch origin && git merge origin/main
   openspec archive <change> -y   # -y: without it the command waits for a confirmation
   git add openspec/changes/<change> openspec/changes/archive openspec/specs
   git commit && git push && gh pr create
   ```

   Get the archive PR merged like any other (CI, review comments), update this checkout, and sweep the finished worktrees (see "Local: parallel work with worktrees").

   CI rejects an archive whose `tasks.md` still has unchecked tasks, or whose added or modified scenarios have no `@spec`-annotated test on the implementing repositories' `main`.

### Branch work in this repository

Everything that needs a branch here happens in a worktree cut from `origin/main`. A change uses its one worktree for the plan PR, proto PRs and the archive PR; other work gets its own:

```bash
S=<path-to-this-checkout>
bash "$S/.claude/skills/change-workflow/scripts/add-worktree.sh" "$S" "$S/.claude/worktrees/<name>" <branch>
cd "$S/.claude/worktrees/<name>"
```

Commit hooks and `openspec archive` run in the worktree, so run them from inside it. The scenario coverage check finds the implementing repositories next to this checkout, wherever the worktree is.

After a PR merges, update this checkout:

```bash
git -C "$S" fetch origin && git -C "$S" merge --ff-only origin/main
```

### Local setup (once per machine)

```bash
npm install -g @fission-ai/openspec@1.13.2      # the version the committed /opsx files were generated with
L=~/dev/src/github.com/liverty-music           # any layout works; siblings are just convenient
for r in specification backend frontend cloud-provisioning; do gh repo clone liverty-music/$r "$L/$r"; done
openspec store register "$L/specification" --id openspec-store
openspec config set defaultStore openspec-store  # optional: resolve to the store from anywhere
openspec config set delivery commands           # `openspec update` then writes only the /opsx commands, not a skill copy of each
```

Keep this checkout of `specification` on `main` and update it with `git fetch origin && git merge --ff-only origin/main` before planning: it is the store, and OpenSpec never pulls for you. To start one session per repository, Claude Desktop needs each of the four directories opened and trusted once (New session). `openspec doctor` from any repository reports whether the store resolves. After `openspec update` in this repository, run `git restore openspec/AGENTS.md`: the update deletes that file, which is ours.

### Local: parallel work with worktrees

Each change has its own worktree in every repository it touches, so changes run in parallel without touching each other's files: `<repo>/.claude/worktrees/<change>/` on branch `worktree-<change>`. Gitignored files a worktree needs (e.g. the Playwright auth session in `frontend`) are copied in from each repository's `.worktreeinclude`.

Clean up after the archive PR merges and this checkout is updated. The `specification` session does this itself, from this checkout and not from inside a worktree, without asking; run it by hand only for what a session left behind:

```bash
cd "$L/specification"
python3 scripts/sweep-worktrees.py          # report what it would remove and why it keeps the rest
python3 scripts/sweep-worktrees.py --apply  # remove
```

It sweeps every repository, so it also catches what earlier changes left behind. It removes a worktree only when its pull request is merged, its change is archived, nothing in it would be lost and nobody is using it, then removes any saved OpenSpec workset whose worktrees are all gone. It keeps branches. A process still running in a worktree keeps the change's worktrees until a later run.

### Cloud: Claude Code on the web

Use a **Claude Project** that contains all four repositories: each thread clones them side by side and loads every repository's `CLAUDE.md`, skills and `/opsx:*` commands. Install the Claude GitHub App on the repositories so threads can push.

- **Environment setup script** (Project settings → Environment), Trusted network access is enough:

  ```bash
  npm install -g @fission-ai/openspec@1.13.2
  ```

- **Store registration** happens at the start of a thread, because the clone path is only known then. From inside any repository clone:

  ```bash
  openspec doctor   # if openspec-store is not registered:
  openspec store register "$(git rev-parse --show-toplevel)/../specification" --id openspec-store
  ```

  In a single-repository session without a `specification` clone, clone it anywhere first (`git clone --depth 1 https://github.com/liverty-music/specification.git /tmp/openspec-store`) and register that path.
- **One thread per change**: a thread cannot start sessions per repository, so it holds all four repositories, does every repository's tasks in order, and reads a repository's `AGENTS.md` before working there. It records progress on a `worktree-<change>` branch of its `specification` clone and pushes only its own branches.
- **No repository hooks run** in multi-repository threads (Claude Code reads no repository's `.claude/settings.json` there), so the pre-commit gate does not fire: run `make check` in the repository before committing. CI remains the gate on every PR.
- Plan in a thread whose working repository is `specification`; the implementing thread also does the close-out.

## This repository's own work

Tools are pinned in `.mise/config.toml` (`buf`, `pre-commit`): run `mise install`, then `pre-commit install && pre-commit install --hook-type pre-push`.

- **Proto** lives in `proto/liverty_music/` (`entity/`, `rpc/`); rules are in `proto/AGENTS.md` and the `rpc-design` skill. `make lint` runs `buf lint`; `make breaking` compares against `origin/main` (CI runs it on every PR; an intended break passes with the `buf skip breaking` label).
- **Checks**: `make check` runs `lint`, `words` (forbidden vocabulary) and `diagrams`. The commit hooks run buf lint, format and breaking, the spec layout, diagram and vocabulary checks, and the usual whitespace and YAML checks.
- **Release**: merging a proto change to `main` and publishing a GitHub Release (`vX.Y.Z`) runs `buf-release.yml`, which pushes the module to BSR (`buf.build/liverty-music/schema`) with the release label; BSR then generates the Go and TypeScript packages that `backend` and `frontend` consume. Never run `buf push` or `buf generate` locally.
