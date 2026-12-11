# C78a: journal outside the code repo (agent-runner 0.117.0)

## Finding (read from agent_runner/config.py, brief.py, plansync.py, plan_brief.py)
- `Config.journal` is `self.root / [plan] journal`. An absolute path works (pathlib drops the root); `~` is NOT expanded
  (unlike `[plan] dir`, which expands `~` and is shared by every worktree).
- The brief (brief.py:230) prints `relpath(journal, root)`, so an absolute journal shows as `../plan/journal/...` from a slot.
  Slots (`~/runs/iFizBox/sN`) and `merge` sit at the same depth, so it resolves there; the main checkout (`~/repos/iFizBox`)
  would resolve `../plan/journal` to `~/repos/plan/journal` (wrong).
- plansync commits the plan clone with `git add -A` on each plan edit (`done` ticks the plan), so journal files written into
  the plan clone ride along with the next plan commit and push; there is no commit of their own.
- Research-task allowed files (brief.py:421) only list a journal inside the repo; an outside journal is not listed (harmless).
- Tried: set `journal = "/home/ryha/runs/iFizBox/plan/journal"` in runner.toml temporarily; config accepts it. Reverted:
  a machine path must not live in runner.toml (CLAUDE.md), and the plan's own wording puts it in runner.local.toml,
  which only exists in the main checkout (not in worktrees), so slots would not see it.

## Conclusion
runner.toml is left unchanged (`journal = "journal"`, joinable/untested still apply to in-repo journals). Making it
work portably needs an agent-runner change: resolve a relative `[plan] journal` against the plan dir when
the plan is external (or expand `~`), and print it in briefs from there. Blocked with a DECIDE to file that in agent-runner.

## Not verified
- A full session brief from the new place was not rendered end to end (only `plan brief`, which does not show the journal folder);
  the path was derived from the code.

## Answer
Person said: file it. Filed as T97 (agent-runner change; no agent-runner checkout on this machine). runner.toml unchanged.
