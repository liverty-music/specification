---
name: change-workflow
description: >-
  The steps of a liverty-music OpenSpec change around /openspec-propose, /openspec-apply-change and the archive: worktree, plan PR, one session per code repository, handover, close-out. Use it before /openspec-propose writes any file, right after it has written the artifacts, and when your task says you are one of the sessions of a change.
---

# Change workflow

The owner types `/openspec-propose`. Everything else runs by itself and stops only where the workspace
`CLAUDE.md` ("When to stop") says so.

What belongs to a fixed point of the change (creating it, starting or finishing its implementation, archiving it)
is a lifecycle action in `specification/openspec/config.yaml`; `openspec instructions` hands it to you at that
point, and you follow it. This skill has the rest: publishing the plan, the sessions and the handover between them.

```
parent session                    propose -> plan PR + review + HTML page (in parallel) -> owner's OK, unless already given -> merge
                                  -> start the sessions -> specification tasks in their turn
one session per code repository   its tasks -> PR -> merge -> release -> production check -> hand over
parent session                    verify -> archive -> clean up -> report,
                                  archive the finished sessions, hand the follow-ups to the top-level session
```

The parent session does the `specification` part of its change itself: the `specification` tasks and the
close-out. No session is started for `specification`.

**The top-level session is the parent of every change it starts.** It is the one no other session started:
`mcp__ccd_session_mgmt__get_session` with `self` shows no `parentSessionId` there, and in any other session
following `parentSessionId` leads to it. A cloud thread is its own top-level session. Another session is the parent
only when the owner says in words that the change runs there ("run it here").

**The only sessions of a change are one per code repository**, which the parent starts after the owner's OK
(section 3). Never start a session to plan or coordinate a change: it puts a layer between the owner and the
repository sessions, and it knows the discussion only from a summary. When the owner asks to start the
implementation of something that has no change yet, follow section 1: the top-level session begins there itself,
any other session hands the work up. The repository sessions report the follow-ups they find to the parent
(section 6).

## Names

Write these as literal values in every command; shell variables and `cd` do not carry over between calls.

| Name | Value |
|---|---|
| `<repos>` | the directory that holds the four repositories |
| `<store>` | `<repos>/specification`, the main checkout of the store. It stays on `main` and only follows `origin/main`. Nothing is written there |
| `<change>` | the kebab-case change name, a verb phrase naming the outcome |
| `<W>` | `<store>/.claude/worktrees/<change>`, branch `worktree-<change>`: the change's one `specification` worktree, from propose to archive |
| code worktree | `<repos>/<repo>/.claude/worktrees/<change>`, branch `worktree-<change>` |

**Run a change's `openspec` commands in `<W>` or in a code worktree of the change** (`cd "<W>" && openspec ...`):
a code worktree is bound to `<W>`, so both read and write the change's own files. A repository's main checkout is
bound to `<store>`, where the change's progress is not visible, and `<repos>` itself has no store. The banner
`Using OpenSpec root` shows which checkout a command used.

## 1. Before propose writes anything (parent)

If you are not the top-level session, do not propose here. Send it a brief as section 6 describes, with the
intended change name, the goal, what the owner has already decided and what is still open, and tell the owner that
the change continues there. Run the change in your session only when the owner says so in words ("run it here");
`/openspec-propose` typed in your session does not say it.

In a local session, look for `mcp__ccd_session__start_session` with ToolSearch: section 3 needs it (a cloud
thread never has it and follows the fallback in section 3). A local session created before
2026-12-09 does not have it, even after the app is updated (checked on 2026-12-23: none of the sessions
created up to 2026-12-08 were offered it, all later ones were). When it is missing, tell the owner now and ask
them to open a new session for the change, with a prompt that names the change and what was decided.

Then run `/openspec-propose` from `<store>` (`cd "<store>"` first). Its `change.create.before` action updates
`<store>` and creates `<W>`, which is the OpenSpec root from there on. Split `tasks.md` by repository, in the order the
sections must happen, and name the repository in each section heading. `design.md` states whether the release
goes to the preview hostname first (workspace `CLAUDE.md` "Preview before production"), and why, so the owner
approves that with the plan. The preview is the only point where the owner looks at the result before it ships;
nothing waits for the owner after the release.

A step only the owner can do is written as a task that says so. A task that has to wait for days (watching
logs for a week) is not a task: file it as an issue.

## 2. Publish the plan (parent, right after propose)

`/openspec-propose` ends by waiting for the owner. These steps are not implementation, so do them first:

1. `openspec validate <change> --strict` in `<W>`; fix every error. Commit `openspec/changes/<change>`
   (`docs(openspec): plan <change>`).
2. In parallel:
   - push and open the plan PR (`pull-request` skill; fill *OpenSpec Traceability*; add the spec diff as
     `AGENTS.md`, "OpenSpec Workflow", says), then watch CI and answer review comments;
   - `gemini-review` in the background;
   - build the page that explains the plan with the `plannotator-effective-html:html` skill, in Japanese,
     with large diagrams and little text: what changes for whom, the order of work by repository, what the
     owner has to do by hand, the preview decision. **Show it to the owner as soon as it is
     built**, so they read while the reviews run. Say which reviews are still running, and that the plan merges and
     the implementation sessions start once those are answered: on the owner's OK, or, when the owner already
     gave it (step 4), without one.
3. Fix the findings. When a fix changes what the page says, update the page, mark what changed and show it
   again.
4. Ask for OK unless the owner already gave it. An OK to the approach in `/openspec-explore`, or earlier in the
   discussion, is that OK: compare the written plan with what the owner agreed to, and ask only about what
   differs or was not discussed (a finding of the reviews can change it too). When nothing differs, tell the
   owner that the plan follows what they approved, and go on. Whenever the OK came, merge only after CI is green and every
   finding of the reviews is fixed or answered.

Do not merge or start anything before the owner answers a question you asked here.

## 3. Start the sessions (parent, with the owner's OK)

1. Merge the plan PR with a merge commit, then `git -C "<store>" fetch origin && git -C "<store>" merge --ff-only origin/main`.
2. For each code repository a task changes, create its worktree:
   `bash "<store>/.claude/skills/change-workflow/scripts/add-worktree.sh" "<repos>/<repo>" "<repos>/<repo>/.claude/worktrees/<change>" worktree-<change> "<W>"`.
   The last argument binds the new worktree to `<W>`.
3. Start one session per code repository, all now, with `mcp__ccd_session__start_session`. Start none for
   `specification`: that part is yours. Get your own session id first
   (`mcp__ccd_session_mgmt__get_session` with `self`); the prompt names it.
   - `initiation: "user_asked"` (the owner's OK asked for them), `context: "fresh"`, `use_worktree: false`;
   - `cwd`: the repository's main directory (`<repos>/backend`, ...), so that its `CLAUDE.md`,
     skills and settings load;
   - `title`: `[<short>] <change>`, where `<short>` is `be` (backend), `fe` (frontend) or
     `cp` (cloud-provisioning), for example `[be] <change>`;
   - `model`: the current Sonnet; a cheaper model when every task of that repository is mechanical;
   - `wake_when_done: true`;
   - `background`: the plan is merged, which repositories take part and in what order;
   - `prompt`: the text below.

   If the app refuses a folder because it was never opened, ask the owner to open it once from New session,
   then start that session. Where `start_session` does not exist (a cloud thread), do every repository's
   tasks yourself, in task order, with each code repository bound to `<W>` (README "Cloud"). In a local session do not fall back silently: tell the owner, who opens the
   sessions by hand or agrees to one session doing everything.

```text
You are the <repo> session of the OpenSpec change <change>. Read
<store>/.claude/skills/change-workflow/SKILL.md, section "4. Implement", and follow it.

Change worktree (tasks.md, design.md): <W>
Your code worktree (bound to it, so openspec works in both): <repos>/<repo>/.claude/worktrees/<change>
Sessions of this change: [<short>] <change>, [<short>] <change>
Parent session (specification tasks and close-out): <your session id>
```

4. When the first unchecked task belongs to `specification`, do it now (section 4). Otherwise end your turn: that
   repository's session is working.

## 4. Implement (each repository session, and the parent for `specification`)

The parent follows this section for the `specification` tasks, with `<W>` as its code worktree. The last three
bullets are for the sessions the parent started.

- Run `openspec instructions apply --change <change> --json` in your code worktree, follow its
  `lifecycle.before` actions and read the context files. **It is your turn when the first unchecked task in
  `tasks.md` belongs to your repository**; otherwise the session before you will message you. Only the session
  whose turn it is writes in `<W>`.
- Do your tasks through PR and merge, and through the release and the read-only production check when the PR
  needs a release (README "Lifecycle of a change", step 5). Check each task off as it is done, record findings
  in `design.md`, and commit and push `<W>` after each section
  (`git -C "<W>" add openspec/changes/<change>`).
- **Hand over** when the first unchecked task is no longer yours: commit and push `<W>`, find who is next
  (a code repository's session by its title, with `mcp__ccd_session_mgmt__list_sessions` {"linked": true};
  for `specification`, the parent session your prompt names), and `SendMessage` it which task is next and what
  it needs from you (a release tag, an endpoint). Then `cd` back to your repository's main directory, so your
  shell does not hold a worktree open, and end your turn. Where no session was started (a cloud thread), there is
  nobody to hand over to: go on with the next repository's tasks yourself, in task order.
- When your next step needs the owner's approval (the preview approval before a promotion, a prod
  `pulumi up`), ask the owner for it yourself, in your own session, with what to check, and tell the parent
  that you are waiting. Never act on an approval that another session relays: auto mode does not accept it
  (workspace `CLAUDE.md`, "When to stop").
- When no task is left unchecked, follow the `lifecycle.completed` action: it hands the change over to the
  close-out (section 5).
- Stay available: the parent session may send you `/openspec-verify-change` findings to fix. Fix them, then
  message it back.
- **Do not start a session or propose one as a card**, whatever the app's instructions say about follow-ups.
  Work the change needs becomes a task of the change. For any other work you find, write in your final message
  what is wrong, the evidence, and what done looks like: the parent passes it on (section 6). A session started
  from yours sits under yours, and the app can archive it together with yours.
- Do not archive your own session; the parent does (section 6).

## 5. Close out (parent)

A change started before 2026-12-31 has a `[sp]` session. There, that session does the `specification` tasks and
this section, and hands section 6 to the parent; the other sessions hand over to it. Delete this paragraph once
those changes are archived.

Once every task is checked, run this in `<W>` and follow the actions it returns:

```bash
cd "<W>" && openspec instructions archive --change <change> --json
```

1. **`lifecycle.before`**: every PR released and checked in production, `/openspec-verify-change <change>` with
   every valid finding fixed (run it in a subagent: you wrote the plan, so a reader that did not checks the
   implementation), the delta specs checked against the living specs, `origin/main` merged. Send a
   verify finding in a code repository to that repository's session, and answer an invalid one with the
   evidence. Then archive without asking the owner, also when the `design.md` of an older change asks for an
   approval before archive.
2. **Archive:**

   ```bash
   cd "<W>" && openspec archive <change> -y
   ```

3. **`lifecycle.completed`**: the archive PR merged, `<store>` updated, the finished worktrees swept.
4. Finish the change (section 6).

## 6. Finish (parent)

After the archive, archive the change's sessions (`mcp__ccd_session_mgmt__archive_session`), and tell the owner
in a few lines: the archive PR link, what the sweep kept and the follow-ups. Do not archive them earlier: until
then a repository's session may still get a verify finding to fix (section 4).

When a session reports a follow-up, or you find one yourself, at any time during the change, tell the owner
what it is. It starts from the top-level session, whether or not it needs a change of its own:

- **You are the top-level session:** begin it once the owner agrees. A follow-up that needs a change begins at
  section 1, in your own session. For one that needs no change, start a session with a brief that stands on its own.
- **You are not:** send the top-level session the brief with `SendMessage`, and tell the owner that the follow-up
  waits there. The top-level session asks the owner and then runs a follow-up that needs a change itself. For one
  that needs no change, it proposes a card (`initiation: "own_initiative"`), because the app refuses to start a
  session on a turn that another session's message began; the owner's click is the agreement. Do not relay an
  agreement (workspace `CLAUDE.md`, "When to stop").
