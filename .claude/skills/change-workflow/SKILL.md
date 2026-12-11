---
name: change-workflow
description: The steps of a liverty-music OpenSpec change around /opsx:propose, /opsx:apply and the archive - the change's worktree, the plan PR with its HTML explanation, one implementation session per repository, handing work between them, and the close-out. Use it whenever you are about to run openspec-propose or /opsx:propose for a liverty-music change (before it writes any file), right after it has written the artifacts, and when your task says you are one of the sessions of a change.
---

# Change workflow

The owner types `/opsx:propose`. Everything else runs by itself and stops only where the workspace
`CLAUDE.md` ("When to stop") says so.

```
parent session            propose -> plan PR + review + HTML page (in parallel) -> owner's OK -> merge
                          -> start the sessions
one session per repository   its tasks -> PR -> merge -> release -> production check -> hand over
specification session        proto tasks ... then verify -> approval when needed -> archive -> clean up
parent session            report, offer the archive button
```

## Names

Write these as literal values in every command; shell variables and `cd` do not carry over between calls.

| Name | Value |
|---|---|
| `<repos>` | the directory that holds the four repositories |
| `<store>` | `<repos>/specification`, the registered store. It stays on `main` and only follows `origin/main`. Nothing is written there |
| `<change>` | the kebab-case change name, a verb phrase naming the outcome |
| `<W>` | `<store>/.claude/worktrees/<change>`, branch `worktree-<change>`: the change's one `specification` worktree, from propose to archive |
| code worktree | `<repos>/<repo>/.claude/worktrees/<change>`, branch `worktree-<change>` |

**Run every `openspec` command of a change inside `<W>`, without `--store`** (`cd "<W>" && openspec ...`).
From a code repository, or with `--store`, OpenSpec reads and writes `<store>` instead, and what is written
there is not part of the change. This overrides the `openspec-*` skills and `/opsx` commands, which tell you
to keep `--store` on every command.

## 1. Before propose writes anything (parent)

```bash
git -C "<store>" fetch origin && git -C "<store>" merge --ff-only origin/main
bash "<store>/.claude/skills/change-workflow/scripts/add-worktree.sh" "<store>" "<W>" worktree-<change>
```

Then run `openspec-propose` with `<W>` as the OpenSpec root. Split `tasks.md` by repository, in the order the
sections must happen, and name the repository in each section heading. `design.md` states two decisions so
the owner approves them with the plan:

- **Preview:** whether the release goes to the preview hostname first (workspace `CLAUDE.md` "Preview before
  production"), and why.
- **Approval before archive:** needed when the change alters the UI, is high risk (rewrites stored data,
  payments, sign-in or authorization, infrastructure that is hard to revert) or is complex; otherwise not.

A step only the owner can do is written as a task that says so. A task that has to wait for days (watching
logs for a week) is not a task: file it as an issue.

## 2. Publish the plan (parent, right after propose)

`openspec-propose` ends by waiting for the owner. These steps are not implementation, so do them first:

1. `openspec validate <change> --strict` in `<W>`; fix every error. Commit `openspec/changes/<change>`
   (`docs(openspec): plan <change>`).
2. In parallel:
   - push and open the plan PR (`pull-request` skill; fill *OpenSpec Traceability*; add the spec diff as
     `openspec/AGENTS.md` says), then watch CI and answer review comments;
   - `gemini-review` in the background;
   - build the page that explains the plan with the `plannotator-effective-html:html` skill, in Japanese,
     with large diagrams and little text: what changes for whom, the order of work by repository, what the
     owner has to do by hand, the preview and approval decisions.
3. Fix the findings, update the page and mark what changed, show it to the owner, and ask for OK. Say that
   OK merges the plan and starts the implementation sessions.

Do not merge or start anything before the owner answers.

## 3. Start the sessions (parent, on the owner's OK)

1. Merge the plan PR with a merge commit, then `git -C "<store>" fetch origin && git -C "<store>" merge --ff-only origin/main`.
2. For each code repository a task changes, create its worktree:
   `bash "<store>/.claude/skills/change-workflow/scripts/add-worktree.sh" "<repos>/<repo>" "<repos>/<repo>/.claude/worktrees/<change>" worktree-<change>`.
3. Start one session per code repository and one for `specification` (always: it closes the change out),
   all now, with `mcp__ccd_session__start_session`:
   - `initiation: "user_asked"` (the owner's OK asked for them), `context: "fresh"`, `use_worktree: false`;
   - `cwd`: the repository's main directory (`<repos>/backend`, ..., `<store>`), so that its `CLAUDE.md`,
     skills and settings load;
   - `title`: `[<short>] <change>`, where `<short>` is `be` (backend), `fe` (frontend),
     `cp` (cloud-provisioning) or `sp` (specification), for example `[be] <change>`;
   - `model`: the current Sonnet; a cheaper model when every task of that repository is mechanical;
   - `wake_when_done: true`;
   - `background`: the plan is merged, which repositories take part and in what order;
   - `prompt`: the text below.

   If the app refuses a folder because it was never opened, ask the owner to open it once from New session,
   then start that session. Where `start_session` does not exist (a cloud thread), do every repository's
   tasks yourself, in task order.

```text
You are the <repo> session of the OpenSpec change <change>. Read
<store>/.claude/skills/change-workflow/SKILL.md, sections "4. Implement" and (specification only)
"5. Close out", and follow them.

Change worktree (tasks.md, design.md; run openspec here without --store): <W>
Your code worktree: <repos>/<repo>/.claude/worktrees/<change>
Sessions of this change: [<short>] <change>, [<short>] <change>, [sp] <change>
```

For the `specification` session the code worktree is `<W>` itself.

## 4. Implement (each repository session)

- Run `openspec instructions apply --change <change> --json` in `<W>` and read the context files.
- **It is your turn when the first unchecked task in `tasks.md` belongs to your repository.** Otherwise end
  your turn at once; the session before you will message you. Only the session whose turn it is writes in
  `<W>`.
- Do your tasks through PR, merge, release and the read-only production check. Check each task off as it is
  done, record findings in `design.md`, and commit and push `<W>` after each section
  (`git -C "<W>" add openspec/changes/<change>`).
- **Hand over** when the first unchecked task is no longer yours: commit and push `<W>`, find the next
  repository's session with `mcp__ccd_session_mgmt__list_sessions` {"linked": true} by its title, and
  `SendMessage` it which task is next and what it needs from you (a release tag, an endpoint). Then `cd` back
  to your repository's main directory, so your shell does not hold a worktree open, and end your turn.
- When no task is left unchecked, hand over to the `specification` session.
- Stay available: the `specification` session may send you `/opsx:verify` findings to fix. Fix them, then
  message it back.
- Do not archive your session. The owner archives the parent, which archives the finished sessions with it.

## 5. Close out (specification session)

Once every task is checked:

1. Every PR that cites the change is in a release checked in production.
2. Run `/opsx:verify <change>` in `<W>`. Fix every valid finding, whatever its severity; send a finding in a
   code repository to that repository's session. Answer an invalid one with the evidence.
3. When `design.md` says approval is needed and the owner has not already approved the change on the preview
   hostname: build a page (same skill and style as the plan page) that shows what shipped, with screenshots for
   UI changes, and ask the owner to approve the archive.
4. Archive in `<W>`:

   ```bash
   cd "<W>" && git fetch origin && git merge origin/main
   ```

   ```bash
   cd "<W>" && openspec archive <change> -y
   ```

   Stage `openspec/changes/<change>`, `openspec/changes/archive` and `openspec/specs`, commit, push, open
   the PR and merge it.
5. `cd "<store>" && git fetch origin && git merge --ff-only origin/main`, then
   `cd "<store>" && python3 scripts/sweep-worktrees.py --apply`. Report each worktree it keeps, with the
   printed reason.
6. End with a final message that says the change is archived, with the archive PR link and what the sweep
   kept. The parent receives it.

## 6. Finish (parent)

When the `specification` session reports the archive, tell the owner in a few lines and offer the `archive`
action in `wrap_up`. Archiving the parent also archives the finished sessions.

## First run

This workflow has not yet carried a change from end to end. On the first change that does, check these three
and say the result in the final report: one OK from the owner started every session; a session resumed when
its sibling messaged it; the steps of section 2 ran after `/opsx:propose` without being asked. When all three
hold, delete `.claude/skills/plan-change/`, the `store-branch-guard` hook (`pannpers/dotfiles`,
`.claude/hooks/store-branch-guard.js` and its entry in `.claude/settings.json`) and this section.
