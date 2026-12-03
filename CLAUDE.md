## Agent skills

### Issue tracker

Issues are tracked as GitHub Issues in this repo (karimarie67/QA-framework-template), via the `gh` CLI. See `docs/agents/issue-tracker.md`.

### Triage labels

Default five-role label vocabulary (`needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`), applied as-is. See `docs/agents/triage-labels.md`.

### Domain docs

Single-context layout (`CONTEXT.md` + `docs/adr/` at the repo root). See `docs/agents/domain.md`.

## Repository framing

**QA-framework-template** — a generic, site-agnostic Playwright QA automation Framework template: test suites, a CI-driven QA metrics dashboard, and process documentation, instantiated per client Engagement.

### Structure

- `tests/` — Playwright spec files: the site-agnostic skeleton (smoke, error handling, read-only forms, accessibility) and the link checker, plus `tests/unit/` unit tests and `tests/fixtures/site/` (the fixture site `npm run test:skeleton` runs the skeleton against)
- `docs/` — the QA Handbook, the brief template, test management, `docs/agents/` (the agent guidance below), and `docs/plans/` (plans for reviewed changes)
- `dashboards/` — QA metrics dashboard generator and published dashboard, auto-committed by CI after each run
- `scripts/` — Support scripts, including the `template-check` structural smoke check and `hooks-self-test.sh`
- `test-results/` — Evidence root: committed proof of work, the evidence kept for each test. Playwright's own run output goes to the git-ignored `playwright-output/` instead
- `examples/` — trimmed, non-live Examples of the Framework from closed Engagements, kept for reference; not discoverable by the tracked `playwright.config.js`

### Repository-specific rules

- dashboards/ is auto-committed directly to main by the qa-test.yml CI workflow (github-actions[bot]) after every test run. Expect frequent upstream commits touching only that path; rebase/pull before pushing.
- staging and production are Playwright project names (deploy targets in playwright.config.js), not git branches. Do not treat them as protected branches.

## How work is done here

- Small, clear change: make it, verify it (lint, unit tests, and the affected specs), and open a PR.
- **A change to `.github/workflows/`, the dashboard generator or its publish step, the guardrails, or a new spec file** gets a written plan first (`docs/plans/<name>.md`), reviewed by an independent reviewer: a fresh agent that sees only the plan, the files it changes, and these rules, not the conversation. Answer every finding in the plan, and build only once the human approves it.
- Every test is proven able to fail before it's trusted (`.claude/skills/new-engagement/shared-rules.md`).
- In an Engagement, the log (`docs/engagement-log.md`) records each step: what was done, decisions, what was learned, and results.

Read before acting:

- Before any tracker read, write, comment, claim, or transition: `docs/agents/issue-tracker.md`.
- Before creating, classifying, prioritizing, or decomposing tickets: `docs/agents/triage-labels.md`.
- Before planning a change: `docs/agents/planning.md`; and `docs/agents/domain.md` when it introduces or changes domain concepts.
- Before writing acceptance criteria, fixtures, or verification steps: `docs/agents/testing.md`.
- When work depends on a tool or plugin: `docs/agents/tooling.md`.
- Before changing Claude permissions, the git hooks, the secret scan, or these rules: `docs/agents/guardrails.md`, and get the human's approval.

## Guardrails

Enforced in three places, all in this repo and all open source (`docs/agents/guardrails.md`): Claude Code's permission rules (`.claude/settings.json`), the git hooks (`.githooks/`, with gitleaks), and the CI secret scan (`.github/workflows/secret-scan.yml`).

- Protected branches: `main`, `develop`, `master`. Changes land through a PR; never push to them.
- Never merge a PR. The board's `In QA` and `Done` are human-only.
- Never read or write live secret files (`.env` and its variants, `playwright/.auth/`). Use `.example` or `.template` files and ask a human to populate live values out of band. Never paste a secret's value anywhere.
- Never force-push, skip hooks (`--no-verify`, `-n`), destroy uncommitted work, change remotes or credentials, or weaken guardrails.
- No cloud or infrastructure changes (none are configured).
- Guardrail exceptions must be durable, attributable, narrow, environment-specific, and time-bounded, recorded in the log with the human's approval.
- The permission rules match command patterns; they don't understand commands or check MCP tools. Treat their known gaps (`docs/agents/guardrails.md`) as rules you keep, not loopholes: a shell `cat` of a secret file is as forbidden as a `Read`, and an MCP or `gh api` merge or board move is as forbidden as `gh pr merge`.
- Claude permission precedence is `deny` over `ask` over `allow`. A permission mode that suppresses prompts can skip an `ask`, never a `deny`.
