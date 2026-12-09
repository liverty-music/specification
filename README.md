# liverty-music/specification

A repository for managing application entity and API definitions using Protocol Buffers with Buf Schema Registry (BSR) for remote code generation.

## Development workflow (all liverty-music repositories)

This repository is also the **OpenSpec store** `openspec-store`: every spec and change for `specification`, `backend`, `frontend` and `cloud-provisioning` lives under [`openspec/`](openspec/). The other three repositories only carry a pointer (`openspec/config.yaml` with `store: openspec-store`), so any `openspec` command run there resolves here. The workflow below needs nothing beyond [Claude Code](https://code.claude.com/docs), the [OpenSpec CLI](https://github.com/Fission-AI/OpenSpec) and `gh`, and works the same on a laptop and in Claude Code on the web.

### Lifecycle of a change

1. **Plan** in this repository: `/opsx:propose <change>` writes `openspec/changes/<change>/` (proposal, design, delta specs, tasks). Split `tasks.md` by repository. Open the PR from a worktree (see [Branch work in this repository](#branch-work-in-this-repository)), review it as a normal PR and merge it; the `openspec-checks` job of the *CI* workflow validates it (merging waits for it), and a change that modifies existing requirements carries `openspec show <change> --diff` in the PR body.
2. **Implement** with `/opsx:apply <change>` in one session that holds the change's worktree in every affected repository (locally a Claude Desktop session, in the cloud a thread with all four repositories). It carries every task, in task order, through merge, Release and the production check, then closes the change out (step 5), reading a repository's `AGENTS.md` before working there. It stops only for a question the owner must answer. `/opsx:apply` reads the change from the store. Task check-offs and spike results land directly in the `specification` checkout's working tree (on `main`, uncommitted) through the store pointer; nothing in that checkout is committed until close-out.
3. **Proto first** when the contract changes: the `specification` PR merges, a GitHub Release (`vX.Y.Z`) triggers BSR generation, then `backend` / `frontend` consume the generated types. Downstream work starts early against placeholder types; the rules are in the "Cross-repo workflow" section of `backend` and `frontend` AGENTS.md.
4. **Open the implementation PRs.** Every PR fills the *OpenSpec Traceability* section of its template (`OpenSpec-Change`, store commit). Merge order: `specification` → Release/BSR → `backend` / `frontend`; `cloud-provisioning` is independent.
5. **Close out**, in the same session, once the implementation PRs have merged and the release is confirmed in production. The work happens in this repository. Before archiving:

   - **Every PR of the change has shipped.** List every PR that cites the change (its `OpenSpec-Change` field) or was merged while the change was worked on, including follow-ups such as test, copy or dependency fixes. For each one in a repository that ships releases, `git tag --contains <merge-sha>` names a release, and that release was checked in production. A PR with no release is released and checked first. `/opsx:verify` reads only the code, so it does not check this.
   - **Run `/opsx:verify <change>`** and fix every valid finding before the archive, whatever its severity (CRITICAL, WARNING or SUGGESTION). Fix it in the repository that owns it; work the change did not plan is added to its tasks first. A finding that is not valid is answered with the evidence.

   Then archive in a worktree that carries the change's latest progress, committing only that change's paths. A hook checks `openspec validate --strict`, unchecked tasks and scenario coverage when `openspec archive` runs; it does not replace the two steps above.

   ```bash
   S=<path-to-this-checkout>
   git -C "$S" fetch origin
   git -C "$S" worktree add .claude/worktrees/<change>-archive -b <change>-archive origin/main
   cd "$S/.claude/worktrees/<change>-archive"
   rsync -a --delete "$S/openspec/changes/<change>/" openspec/changes/<change>/   # the progress /opsx:apply recorded
   openspec archive <change> -y   # -y: without it the command waits for a confirmation
   git add openspec/changes/<change> openspec/changes/archive openspec/specs
   git commit && git push -u origin <change>-archive && gh pr create
   ```

   Get the archive PR merged like any other (CI, review comments), then sync this checkout (see below), remove the worktree and sweep the finished worktrees (see "Local: parallel work with worktrees"). The session ends there: it reports the archive PR and what the sweep kept, and offers a card that archives the session. It never archives itself.

   One `specification` PR per change, at archive time. CI rejects an archive whose `tasks.md` still has unchecked tasks, or whose added or modified scenarios have no `@spec`-annotated test on the implementing repositories' `main`.

### Branch work in this repository

This checkout is the store. It stays on `main` and holds the uncommitted progress of every change in flight, so it never switches branches. Everything that needs a branch here — a plan PR, a proto PR, an archive — happens in a worktree cut from `origin/main`:

```bash
S=<path-to-this-checkout>
git -C "$S" fetch origin
git -C "$S" worktree add .claude/worktrees/<branch> -b <branch> origin/main
cd "$S/.claude/worktrees/<branch>"
```

- **Plan PR:** copy the change in with `cp -r "$S/openspec/changes/<change>" openspec/changes/`, then commit, push and open the PR.
- **Proto or docs PR:** edit in the worktree directly.
- **Archive:** step 5 above.

Commit hooks and `openspec archive` run in the worktree, so run them from inside it. The scenario coverage check finds the implementing repositories next to this checkout, wherever the worktree is.

After the PR merges, sync this checkout. Touch only that change's paths, because the rest of the working tree is other changes' progress:

```bash
cd "$S" && git fetch origin
# plan PR: move the untracked copy aside so the committed one can land, then restore the progress on top
mv openspec/changes/<change> /tmp/<change> && git merge --ff-only origin/main && cp -r /tmp/<change>/. openspec/changes/<change>/
# archive PR: drop the archived change's leftover edits, then fast-forward
git restore --worktree -- openspec/changes/<change> && git merge --ff-only origin/main
git worktree remove .claude/worktrees/<branch>
```

`git merge --ff-only` stops when another change's untracked plan was merged upstream and not yet synced. That change's owner syncs it as above.

### Local setup (once per machine)

```bash
npm install -g @fission-ai/openspec@1.13.2      # the version the committed /opsx files were generated with
L=~/dev/src/github.com/liverty-music           # any layout works; siblings are just convenient
for r in specification backend frontend cloud-provisioning; do gh repo clone liverty-music/$r "$L/$r"; done
openspec store register "$L/specification" --id openspec-store
openspec config set defaultStore openspec-store  # optional: resolve to the store from anywhere
```

Keep this checkout of `specification` on `main` and update it with `git fetch origin && git merge --ff-only origin/main` before planning or implementing (not `git pull`, which rebases and can autostash other changes' progress): it *is* the store, and OpenSpec never pulls for you. `openspec doctor` from any repository reports whether the store resolves.

### Local: parallel work with worktrees

Every change writes to its own `openspec/changes/<change>/` folder of the store, so parallel changes share its working tree without touching each other's files ([Branch work in this repository](#branch-work-in-this-repository)).

The `plan-change` skill (step 6) creates one worktree per affected repository, each cut from `origin/main`: `<repo>/.claude/worktrees/<change>/` on branch `worktree-<change>`, and `specification/.claude/worktrees/<change>-proto/` for proto work. Gitignored files a worktree needs (e.g. the Playwright auth session in `frontend`) are copied in from each repository's `.worktreeinclude`. It then offers a Claude Desktop session as a card: one click starts a session whose prompt names the change, the store and these worktrees. Each change has its own session and worktrees, so changes run in parallel.

Clean up after the archive PR merges and this checkout is synced. The implementing session does this itself, from this checkout and not from inside a worktree, without asking; run it by hand only for what a session left behind:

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
- **One thread per change**, as locally (step 2): it holds all four repositories and pushes only its own branches.
- **No repository hooks run** in multi-repository threads (Claude Code reads no repository's `.claude/settings.json` there), so the pre-commit gate does not fire: run `make check` in the repository before committing. CI remains the gate on every PR.
- Plan in a thread whose working repository is `specification`; the implementing thread also does the close-out, in its `specification` clone.

## This repository's own work

Tools are pinned in `.mise/config.toml` (`buf`, `pre-commit`): run `mise install`, then `pre-commit install && pre-commit install --hook-type pre-push`.

- **Proto** lives in `proto/liverty_music/` (`entity/`, `rpc/`); rules are in `proto/AGENTS.md` and the `rpc-design` skill. `make lint` runs `buf lint`; `make breaking` compares against `origin/main` (CI runs it on every PR; an intended break passes with the `buf skip breaking` label).
- **Checks**: `make check` runs `lint`, `words` (forbidden vocabulary) and `diagrams`. The commit hooks run buf lint, format and breaking, the spec layout, diagram and vocabulary checks, and the usual whitespace and YAML checks.
- **Release**: merging a proto change to `main` and publishing a GitHub Release (`vX.Y.Z`) runs `buf-release.yml`, which pushes the module to BSR (`buf.build/liverty-music/schema`) with the release label; BSR then generates the Go and TypeScript packages that `backend` and `frontend` consume. Never run `buf push` or `buf generate` locally.
