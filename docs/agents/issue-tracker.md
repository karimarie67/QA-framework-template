# Issue tracker: GitHub

Issues and specs for this repo live as GitHub issues. Use the `gh` CLI for all operations.

## Conventions

- **Create an issue**: `gh issue create --title "..." --body "..."`. Use a heredoc for multi-line bodies.
- **Read an issue**: `gh issue view <number> --comments`, filtering comments by `jq` and also fetching labels.
- **List issues**: `gh issue list --state open --json number,title,body,labels,comments --jq '[.[] | {number, title, body, labels: [.labels[].name], comments: [.comments[].body]}]'` with appropriate `--label` and `--state` filters.
- **Comment on an issue**: `gh issue comment <number> --body "..."`
- **Apply / remove labels**: `gh issue edit <number> --add-label "..."` / `--remove-label "..."`
- **Close**: `gh issue close <number> --comment "..."`

Infer the repo from `git remote -v`; `gh` does this automatically when run inside a clone.

## Pull requests as a triage surface

**PRs as a request surface: no.** _(Set to `yes` if this repo treats external PRs as feature requests; `/triage` reads this flag.)_

When set to `yes`, PRs run through the same labels and states as issues, using the `gh pr` equivalents:

- **Read a PR**: `gh pr view <number> --comments` and `gh pr diff <number>` for the diff.
- **List external PRs for triage**: `gh pr list --state open --json number,title,body,labels,author,authorAssociation,comments` then keep only `authorAssociation` of `CONTRIBUTOR`, `FIRST_TIME_CONTRIBUTOR`, or `NONE` (drop `OWNER`/`MEMBER`/`COLLABORATOR`).
- **Comment / label / close**: `gh pr comment`, `gh pr edit --add-label`/`--remove-label`, `gh pr close`.

GitHub shares one number space across issues and PRs, so a bare `#42` may be either: resolve with `gh pr view 42` and fall back to `gh issue view 42`.

## When a skill says "publish to the issue tracker"

Create a GitHub issue.

## When a skill says "fetch the relevant ticket"

Run `gh issue view <number> --comments`.

## Wayfinding operations

Used by `/wayfinder`. The **map** is a single issue with **child** issues as tickets.

- **Map**: a single issue labelled `wayfinder:map`, holding the Notes / Decisions-so-far / Fog body. `gh issue create --label wayfinder:map`.
- **Child ticket**: an issue linked to the map as a GitHub sub-issue (`gh api` on the sub-issues endpoint). Where sub-issues aren't enabled, add the child to a task list in the map body and put `Part of #<map>` at the top of the child body. Labels: `wayfinder:<type>` (`research`/`prototype`/`grilling`/`task`). Once claimed, the ticket is assigned to the driving dev.
- **Blocking**: GitHub's **native issue dependencies**, the canonical, UI-visible representation. Add an edge with `gh api --method POST repos/<owner>/<repo>/issues/<child>/dependencies/blocked_by -F issue_id=<blocker-db-id>`, where `<blocker-db-id>` is the blocker's numeric **database id** (`gh api repos/<owner>/<repo>/issues/<n> --jq .id`, _not_ the `#number` or `node_id`). GitHub reports `issue_dependencies_summary.blocked_by` (open blockers only, the live gate). Where dependencies aren't available, fall back to a `Blocked by: #<n>, #<n>` line at the top of the child body. A ticket is unblocked when every blocker is closed.
- **Frontier query**: list the map's open children (`gh issue list --state open`, scoped to the map's sub-issues / task list), drop any with an open blocker (`issue_dependencies_summary.blocked_by > 0`, or an open issue in the `Blocked by` line) or an assignee; first in map order wins.
- **Claim**: `gh issue edit <n> --add-assignee @me`, the session's first write.
- **Resolve**: `gh issue comment <n> --body "<answer>"`, then `gh issue close <n>`, then append a context pointer (gist + link) to the map's Decisions-so-far.

## Tracker policy

Tracker type: **github**. The board is the Engagement's GitHub project (`npm run board:setup`).

This is the repository's policy for tracker reads, writes, readiness, claims,
transitions, human-only actions, and where plans live.

## States

<!-- scripts/setup-project-board.js and its unit test parse this table and the
"Human-only states" line below: keep their shape. -->

| State | Meaning |
|---|---|
| `Backlog` | New issue captured, not yet scoped or prioritized |
| `To Do` | Scoped and queued |
| `In Progress` | Work active |
| `In QA` | QA verifying the fix against the repro steps; human-only transition |
| `Done` | QA verified the fix and closed the issue; human-only transition |

Human-only states: `In QA`, `Done`.

Recommended lifecycle: `Backlog` → `To Do` → `In Progress` → `In QA` → `Done`.

## Read and write rules

- Read the complete ticket and comments before planning or implementation.
- Check work is available before claiming it: ready to implement, unclaimed,
  in an eligible state, with no open impediment, and every `blocked by` ticket
  in `Done`.
- Claim before starting, with one active owner.
- Record blocks, approved scope changes, proof of work, and the PR URL on the
  ticket.
- Never enter `In QA` or `Done`; a human does that after reviewing the PR.
- When blocked, preserve work, record the exact reason and how to resume. On
  resume, reread the ticket and avoid duplicating claims, transitions,
  commits, or comments.
- Plans for reviewed changes live in `docs/plans/` (`docs/agents/planning.md`);
  preview exact tracker writes to the human before publishing them.
- Preserve a ticket's or spec's stated requirements; record changes as
  comments rather than silently rewriting it.

Before creating, classifying, prioritizing, or decomposing tickets, also read
and follow `docs/agents/triage-labels.md`. Do not infer labels or priority from
this document.

## Readiness

Ready to plan: Issue uses the bug_report, QA_finding, or feature_request template with required fields filled in (repro steps, expected/actual behavior, or test objective), and sits in Backlog or To Do.

Ready to implement: Issue is in To Do, has a test case reference or clear acceptance criteria, and is assigned to a developer.

Available to claim: Issue is open, unassigned, sits in Backlog or To Do, and has no open 'Blocked by' reference or linked open blocker.

## Sources and pull requests

| Repository | Path | Source host | Base branch | PR creation command |
|---|---|---|---|---|
| `QA-framework-template` | `.` | github | `main` | `gh pr create --base main --head <feature-branch>` |

The tracker and source host may differ. Never infer tracker operations from the
source host.
